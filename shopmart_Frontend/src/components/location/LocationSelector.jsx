import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Crosshair, Loader2, LocateFixed, MapPin, Plus, X } from "lucide-react";
import { useLocationCtx } from "../../context/LocationContext";
import { geoApi, shortLocation } from "../../services/addressService";
import LocationMap from "./LocationMap";
import LocationSearch, { PincodeSearch } from "./LocationSearch";
import AddressForm from "./AddressForm";
import SavedAddressCard from "./SavedAddressCard";

const GEO_ERRORS = {
  unsupported: "Aapka browser location support nahi karta. Address ya pincode se dhundo.",
  insecure: "Location ke liye HTTPS (ya localhost) chahiye. Address ya pincode se dhundo.",
  1: "Location permission band hai. Browser ki address bar ke lock icon se allow karo, ya neeche address / pincode se dhundo.",
  2: "Abhi aapki location nahi mil rahi (GPS ya network band ho sakta hai). Address ya pincode se dhundo.",
  3: "Location dhundhne mein bahut der lag gayi. Dobara try karo, ya address / pincode se dhundo.",
};

const fromPlace = (r, src) => ({
  lat: r.lat, lon: r.lon, label: r.label || "",
  houseNumber: r.houseNumber || "", street: r.street || "", locality: r.locality || "",
  city: r.city || "", state: r.state || "", pincode: r.pincode || "", src,
});

// Popup: home (search/pincode/GPS/saved) -> map -> form. Mobile par full screen, desktop par card.
export default function LocationSelector({ ui, onClose, onSaved }) {
  const { user, addresses, current, selectAddress, setGuestLocation, notify } = useLocationCtx();
  const editing = ui.edit || null;
  const [view, setView] = useState(editing ? "form" : ui.mode === "add" ? "map" : "home");
  const [draft, setDraft] = useState(null);
  const [formInit, setFormInit] = useState(editing || null);
  const [formKey, setFormKey] = useState(0);
  const [returning, setReturning] = useState(false); // form se map par gaye the
  const [pinData, setPinData] = useState(null);
  const [pinChoice, setPinChoice] = useState(null);
  const [geo, setGeo] = useState({ busy: false, error: "" });
  const [rev, setRev] = useState({ busy: false, error: "" });
  const reqId = useRef(0);

  // Background scroll band + Esc se band
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // ---- Current location: sirf button dabane par, sirf ek baar (continuous tracking nahi) ----
  const useMyLocation = () => {
    setGeo({ busy: false, error: "" });
    if (!("geolocation" in navigator)) return setGeo({ busy: false, error: GEO_ERRORS.unsupported });
    if (!window.isSecureContext) return setGeo({ busy: false, error: GEO_ERRORS.insecure });
    setGeo({ busy: true, error: "" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setGeo({ busy: false, error: "" });
        setDraft({ lat: pos.coords.latitude, lon: pos.coords.longitude, src: "geo", houseNumber: "", street: "", locality: "", city: "", state: "", pincode: "", label: "" });
        setView("map");
      },
      (err) => setGeo({ busy: false, error: GEO_ERRORS[err.code] || GEO_ERRORS[2] }),
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 0 }
    );
  };

  // ---- Marker hilne par address (reverse geocoding) ----
  const moveTo = useCallback((lat, lon) => setDraft((d) => ({ ...(d || {}), lat, lon, src: "map" })), []);

  useEffect(() => {
    if (view !== "map" || !draft || draft.lat == null || (draft.src !== "geo" && draft.src !== "map")) return undefined;
    const my = ++reqId.current;
    const ctrl = new AbortController();
    setRev({ busy: true, error: "" });
    const t = setTimeout(async () => {
      try {
        const r = await geoApi.reverse(draft.lat, draft.lon, ctrl.signal);
        if (my !== reqId.current) return;
        setDraft((d) => (d && d.lat === draft.lat && d.lon === draft.lon ? { ...d, ...fromPlace(r, d.src), lat: d.lat, lon: d.lon } : d));
        setRev({ busy: false, error: "" });
      } catch (e) {
        if (my !== reqId.current || e?.name === "CanceledError" || e?.code === "ERR_CANCELED") return;
        setRev({ busy: false, error: e?.response?.data?.message || "Is jagah ka address nahi mil paya. Aap aage details khud bhar sakte ho." });
      }
    }, 600);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [view, draft?.lat, draft?.lon, draft?.src]); // eslint-disable-line react-hooks/exhaustive-deps

  const pickPlace = (r) => {
    setDraft(fromPlace(r, "search"));
    setRev({ busy: false, error: "" });
    setView("map");
  };

  // ---- Confirm Location ----
  const confirm = (d) => {
    if (!user) {
      // Guest: sirf delivery location set hoti hai. Address save karne ke liye login chahiye.
      setGuestLocation({ locality: d.locality, city: d.city, state: d.state, pincode: d.pincode, latitude: d.lat ?? null, longitude: d.lon ?? null });
      notify("Delivery location set ho gayi");
      return onClose();
    }
    const geoFields = {
      street: d.street, locality: d.locality, city: d.city, state: d.state, pincode: d.pincode,
      latitude: d.lat ?? null, longitude: d.lon ?? null,
    };
    if (returning && formInit) {
      const keep = (nv, ov) => nv || ov || "";
      setFormInit({ ...formInit, ...geoFields, street: keep(d.street, formInit.street), locality: keep(d.locality, formInit.locality), city: keep(d.city, formInit.city), state: keep(d.state, formInit.state), pincode: keep(d.pincode, formInit.pincode) });
    } else {
      setFormInit({ fullName: user.name || "", houseNumber: d.houseNumber, ...geoFields });
    }
    setFormKey((k) => k + 1);
    setView("form");
  };

  const editOnMap = (f) => {
    setFormInit(f);
    setReturning(true);
    setDraft(f.latitude != null ? { lat: f.latitude, lon: f.longitude, src: "form", ...f } : null);
    setRev({ busy: false, error: "" });
    setView("map");
  };

  const back = () => {
    if (view === "form") return editing && !returning ? onClose() : setView("map");
    if (view === "map" && returning) return setView("form");
    setView("home");
  };

  const hasDraft = draft && draft.lat != null;
  const title = { home: "Select Delivery Location", map: "Confirm Location", pincode: "Pincode", form: editing ? "Edit Address" : "Add Address Details" }[view];
  const previewText = rev.busy ? "Address dhundh rahe hain..." : [draft?.houseNumber, draft?.street, draft?.locality, draft?.city, draft?.state, draft?.pincode].filter(Boolean).join(", ") || draft?.label;

  return (
    <div className="fixed inset-0 z-[2000] flex items-end justify-center bg-black/50 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className="flex h-full w-full flex-col overflow-hidden bg-white sm:h-[min(90vh,46rem)] sm:max-w-3xl sm:rounded-2xl">
        <header className="flex items-center gap-2 border-b border-slate-200 px-4 py-3">
          {view !== "home" && (
            <button onClick={back} aria-label="Back" className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100">
              <ArrowLeft size={20} />
            </button>
          )}
          <h2 className="flex-1 text-lg font-black text-slate-900">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 place-items-center rounded-full hover:bg-slate-100">
            <X size={20} />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          {/* ================= HOME ================= */}
          {view === "home" && (
            <div className="space-y-5 p-4 sm:p-6">
              <LocationSearch onPlace={pickPlace} autoFocus />
              <PincodeSearch
                onResult={(d) => {
                  setPinData(d);
                  setPinChoice(null);
                  setView("pincode");
                }}
              />

              <div className="grid gap-3 sm:grid-cols-2">
                <button onClick={useMyLocation} disabled={geo.busy} className="flex h-12 items-center justify-center gap-2 rounded-full bg-purple-600 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-60">
                  {geo.busy ? <Loader2 size={18} className="animate-spin" /> : <LocateFixed size={18} />} Use My Current Location
                </button>
                <button
                  onClick={() => {
                    setDraft(null);
                    setView("map");
                  }}
                  className="flex h-12 items-center justify-center gap-2 rounded-full border-2 border-purple-600 text-sm font-bold text-purple-700 hover:bg-purple-50"
                >
                  <MapPin size={18} /> Select Location on Map
                </button>
              </div>
              {geo.error && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{geo.error}</p>}

              <section>
                <h3 className="mb-2 text-sm font-black uppercase tracking-wide text-slate-500">Saved Addresses</h3>
                {!user ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                    Saved addresses dekhne aur naya address save karne ke liye{" "}
                    <Link to="/login" onClick={onClose} className="font-bold text-purple-700">login karo</Link>.
                  </p>
                ) : addresses === null ? (
                  <p className="py-4 text-center text-sm text-slate-400">Loading...</p>
                ) : addresses.length === 0 ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-600">Abhi koi saved address nahi hai.</p>
                ) : (
                  <div className="space-y-2">
                    {addresses.map((a) => (
                      <button
                        key={a.id}
                        onClick={() => {
                          selectAddress(a);
                          notify(`Delivering to ${shortLocation(a)}`);
                          onClose();
                        }}
                        className="block w-full text-left"
                      >
                        <SavedAddressCard address={a} selected={current?.id === a.id} compact />
                      </button>
                    ))}
                  </div>
                )}
                {user && (
                  <button
                    onClick={() => {
                      setDraft(null);
                      setView("map");
                    }}
                    className="mt-3 flex items-center gap-2 text-sm font-bold text-purple-700"
                  >
                    <Plus size={18} /> Add New Address
                  </button>
                )}
              </section>
            </div>
          )}

          {/* ================= PINCODE ================= */}
          {view === "pincode" && pinData && (
            <div className="space-y-4 p-4 sm:p-6">
              <div>
                <p className="text-2xl font-black text-slate-900">{pinData.pincode}</p>
                <p className="text-sm text-slate-600">{pinData.district}, {pinData.state}</p>
              </div>
              <p className="text-sm text-slate-600">
                Ek pincode mein kai area ho sakte hain. Apna area chuno ({pinData.places.length}):
              </p>
              <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Locality">
                {pinData.places.map((p, i) => (
                  <label key={`${p.name}${i}`} className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm ${pinChoice === i ? "border-purple-600 bg-purple-50" : "border-slate-200"}`}>
                    <input type="radio" name="locality" checked={pinChoice === i} onChange={() => setPinChoice(i)} className="accent-purple-600" />
                    <span>
                      <b className="block text-slate-900">{p.name}</b>
                      <span className="text-xs text-slate-500">{p.block || p.district}</span>
                    </span>
                  </label>
                ))}
              </div>
              {pinData.lat != null && (
                <div>
                  <p className="mb-1 text-xs text-slate-500">Pincode ka lagbhag area (exact ghar nahi):</p>
                  <LocationMap position={{ lat: pinData.lat, lon: pinData.lon }} readOnly height="11rem" className="border border-slate-200" />
                </div>
              )}
              <div className="flex flex-wrap gap-3">
                <button
                  disabled={pinChoice === null}
                  onClick={() => {
                    const p = pinData.places[pinChoice];
                    confirm({ lat: pinData.lat ?? undefined, lon: pinData.lon ?? undefined, pincode: pinData.pincode, locality: p.name, city: p.district, state: p.state, houseNumber: "", street: "" });
                  }}
                  className="h-12 flex-1 rounded-full bg-purple-600 px-6 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-50"
                >
                  Confirm Location
                </button>
                {pinData.lat != null && (
                  <button
                    disabled={pinChoice === null}
                    onClick={() => {
                      const p = pinData.places[pinChoice];
                      setDraft({ lat: pinData.lat, lon: pinData.lon, src: "pin", pincode: pinData.pincode, locality: p.name, city: p.district, state: p.state, houseNumber: "", street: "", label: `${p.name}, ${p.district}` });
                      setView("map");
                    }}
                    className="h-12 rounded-full border-2 border-purple-600 px-6 text-sm font-bold text-purple-700 hover:bg-purple-50 disabled:opacity-50"
                  >
                    Map par adjust karo
                  </button>
                )}
              </div>
              {pinChoice === null && <p className="text-xs text-slate-500">Pehle apna area chuno. Hum apne aap koi area select nahi karte.</p>}
            </div>
          )}

          {/* ================= MAP ================= */}
          {view === "map" && (
            <div className="flex h-full min-h-[30rem] flex-col gap-3 p-4 sm:p-6">
              <LocationSearch onPlace={pickPlace} placeholder="Search location on map" />
              <div className="relative min-h-[16rem] flex-1">
                <LocationMap position={hasDraft ? { lat: draft.lat, lon: draft.lon } : null} onChange={moveTo} className="border border-slate-200" />
                <button
                  onClick={useMyLocation}
                  disabled={geo.busy}
                  aria-label="Use my current location"
                  title="Use my current location"
                  className="absolute bottom-3 right-3 z-[500] grid h-11 w-11 place-items-center rounded-full bg-white text-purple-700 shadow-lg hover:bg-purple-50"
                >
                  {geo.busy ? <Loader2 size={20} className="animate-spin" /> : <Crosshair size={20} />}
                </button>
              </div>
              {geo.error && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">{geo.error}</p>}

              <div className="rounded-xl bg-slate-50 p-3">
                {hasDraft ? (
                  <>
                    <p className="text-xs font-bold uppercase text-slate-500">Selected location</p>
                    <p className="mt-0.5 text-sm font-semibold text-slate-900">{previewText || "—"}</p>
                    {rev.error && <p className="mt-1 text-xs text-amber-700">{rev.error}</p>}
                    <p className="mt-1 text-[11px] text-slate-400">Marker ko drag karo ya map par kahin bhi click karke jagah badlo.</p>
                  </>
                ) : (
                  <p className="text-sm text-slate-600">Map par click karo, upar search karo, ya neeche wale button se apni current location lo.</p>
                )}
              </div>
              <button
                disabled={!hasDraft || rev.busy}
                onClick={() => confirm(draft)}
                className="h-12 rounded-full bg-purple-600 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-50"
              >
                {rev.busy ? "Address dhundh rahe hain..." : "Confirm Location"}
              </button>
            </div>
          )}

          {/* ================= FORM ================= */}
          {view === "form" && formInit !== null && (
            <div className="p-4 sm:p-6">
              <AddressForm key={formKey} initial={formInit} editingId={editing?.id} onSaved={onSaved} onChangeOnMap={editOnMap} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
