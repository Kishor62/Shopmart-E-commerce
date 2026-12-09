// Map ke liye geocoding proxy: address search (Nominatim), reverse geocoding, pincode lookup (India Post).
// Browser seedha 3rd-party ko nahi bulata: yahan cache hota hai, Nominatim ki policy (1 request/second,
// proper User-Agent) follow hoti hai, aur sirf search text / coordinates jaate hain (koi user info nahi).
// Production mein heavy traffic ho to GEO_NOMINATIM_URL ko apne/paid geocoder se badal do.
const NOMINATIM = process.env.GEO_NOMINATIM_URL || "https://nominatim.openstreetmap.org";
const POSTAL = "https://api.postalpincode.in/pincode";
const UA = `ShopMart/1.0 (${process.env.GEO_CONTACT_EMAIL || "set GEO_CONTACT_EMAIL in .env"})`;

// ---- chhota in-memory cache ----
const cache = new Map();
const TTL = 60 * 60 * 1000;
const cacheGet = (k) => {
  const e = cache.get(k);
  if (!e) return undefined;
  if (e.exp < Date.now()) return cache.delete(k), undefined;
  return e.v;
};
const cacheSet = (k, v) => {
  if (cache.size > 500) cache.delete(cache.keys().next().value);
  cache.set(k, { v, exp: Date.now() + TTL });
};

// ---- Nominatim: 1 request/second queue ----
let chain = Promise.resolve();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
function nominatim(path) {
  const run = chain.then(async () => {
    const res = await fetch(`${NOMINATIM}${path}`, { headers: { "User-Agent": UA, "Accept-Language": "en" }, signal: AbortSignal.timeout(8000) });
    if (!res.ok) throw new Error(`geocoder ${res.status}`);
    return res.json();
  });
  chain = run.then(() => sleep(1100), () => sleep(1100));
  return run;
}

// ---- IP rate limit (public endpoints hain) ----
const hits = new Map();
export const geoLimiter = (req, res, next) => {
  const now = Date.now();
  const k = req.ip;
  const arr = (hits.get(k) || []).filter((t) => now - t < 60_000);
  if (arr.length >= 40) return res.status(429).json({ success: false, message: "Bahut zyada requests, thodi der baad try karo." });
  arr.push(now);
  hits.set(k, arr);
  if (hits.size > 5000) hits.clear();
  next();
};

const wrap = (fn) => (req, res) =>
  Promise.resolve(fn(req, res)).catch((e) => {
    console.error("geo error:", e.message);
    res.status(502).json({ success: false, message: "Location service abhi available nahi hai. Thodi der baad try karo ya pincode se dhundo." });
  });

const shape = (r) => {
  const a = r.address || {};
  const locality = a.suburb || a.neighbourhood || a.quarter || a.city_district || a.village || a.hamlet || a.town || "";
  return {
    label: r.display_name,
    lat: Number(r.lat),
    lon: Number(r.lon),
    houseNumber: a.house_number || "",
    street: [a.road, a.residential].filter(Boolean)[0] || "",
    locality,
    city: a.city || a.town || a.county || a.state_district || a.village || "",
    state: a.state || "",
    pincode: /^\d{6}$/.test(a.postcode || "") ? a.postcode : "",
  };
};

// GET /api/geo/search?q=
export const search = wrap(async (req, res) => {
  const q = String(req.query.q || "").trim().slice(0, 120);
  if (q.length < 3) return res.json({ success: true, results: [] });
  const key = `s:${q.toLowerCase()}`;
  let results = cacheGet(key);
  if (!results) {
    const data = await nominatim(`/search?format=jsonv2&addressdetails=1&limit=6&countrycodes=in&q=${encodeURIComponent(q)}`);
    results = data.map(shape);
    cacheSet(key, results);
  }
  res.json({ success: true, results });
});

// GET /api/geo/reverse?lat=&lon=
export const reverse = wrap(async (req, res) => {
  const lat = Number(req.query.lat);
  const lon = Number(req.query.lon);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || Math.abs(lat) > 90 || Math.abs(lon) > 180) {
    return res.status(400).json({ success: false, message: "Sahi coordinates do" });
  }
  const key = `r:${lat.toFixed(4)},${lon.toFixed(4)}`; // ~11m precision par cache
  let result = cacheGet(key);
  if (!result) {
    const data = await nominatim(`/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${lat}&lon=${lon}`);
    if (data.error) return res.status(404).json({ success: false, message: "Is jagah ka address nahi mila" });
    result = shape(data);
    cacheSet(key, result);
  }
  res.json({ success: true, result: { ...result, lat, lon } });
});

// GET /api/geo/pincode/:pin
export const pincode = wrap(async (req, res) => {
  const pin = String(req.params.pin || "");
  if (!/^[1-9]\d{5}$/.test(pin)) return res.status(400).json({ success: false, message: "6 digit ka sahi pincode daalo" });
  const key = `p:${pin}`;
  let out = cacheGet(key);
  if (!out) {
    const r = await fetch(`${POSTAL}/${pin}`, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(8000) });
    if (!r.ok) throw new Error(`postal ${r.status}`);
    const body = await r.json();
    const offices = body?.[0]?.Status === "Success" ? body[0].PostOffice || [] : [];
    if (!offices.length) return res.status(404).json({ success: false, message: "Ye pincode nahi mila. Dobara check karo." });

    // Ek pincode mein kai locality ho sakti hain; sabko list karte hain, koi apne aap select nahi hoti
    const places = offices.map((o) => ({ name: o.Name, block: o.Block || "", district: o.District, state: o.State }));
    out = { pincode: pin, district: offices[0].District, state: offices[0].State, places, lat: null, lon: null };
    try {
      const geo = await nominatim(`/search?format=jsonv2&limit=1&countrycodes=in&postalcode=${pin}`);
      if (geo[0]) Object.assign(out, { lat: Number(geo[0].lat), lon: Number(geo[0].lon) });
    } catch {
      /* coordinates optional hain */
    }
    cacheSet(key, out);
  }
  res.json({ success: true, ...out });
});
