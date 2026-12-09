import { useEffect, useRef, useState } from "react";
import { Loader2, MapPin, Search } from "lucide-react";
import { geoApi } from "../../services/addressService";

const msg = (e) => e?.response?.data?.message || "Abhi search nahi ho paya. Thodi der baad try karo.";

// Address / area / landmark ka autocomplete. Pick karne par onPlace(result) chalta hai.
export default function LocationSearch({ onPlace, autoFocus = false, placeholder = "Search area, locality, city or landmark" }) {
  const [q, setQ] = useState("");
  const [items, setItems] = useState([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);
  const seq = useRef(0);

  useEffect(() => {
    const text = q.trim();
    setError("");
    if (text.length < 3) {
      setItems([]);
      setBusy(false);
      return undefined;
    }
    const my = ++seq.current;
    const ctrl = new AbortController();
    setBusy(true);
    const t = setTimeout(async () => {
      try {
        const res = await geoApi.search(text, ctrl.signal);
        if (my !== seq.current) return;
        setItems(res);
        setOpen(true);
        if (!res.length) setError("Kuch nahi mila. Doosra naam ya pincode try karo.");
      } catch (e) {
        if (my === seq.current && e?.code !== "ERR_CANCELED" && e?.name !== "CanceledError") setError(msg(e));
      } finally {
        if (my === seq.current) setBusy(false);
      }
    }, 500); // har akshar par nahi, ruk kar search (Nominatim policy)
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  return (
    <div className="relative">
      <div className="relative">
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          autoFocus={autoFocus}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onFocus={() => items.length && setOpen(true)}
          placeholder={placeholder}
          aria-label="Search address"
          className="h-12 w-full rounded-full border border-slate-300 bg-white pl-11 pr-11 text-sm outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
        />
        {busy && <Loader2 size={18} className="absolute right-4 top-1/2 -translate-y-1/2 animate-spin text-purple-600" />}
      </div>
      {error && <p className="mt-1.5 px-3 text-xs text-slate-500">{error}</p>}
      {open && items.length > 0 && (
        <ul className="absolute z-[1100] mt-1 max-h-64 w-full overflow-auto rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          {items.map((r, i) => (
            <li key={`${r.lat}${r.lon}${i}`}>
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  setQ("");
                  setItems([]);
                  onPlace(r);
                }}
                className="flex w-full items-start gap-3 px-4 py-2.5 text-left text-sm hover:bg-purple-50"
              >
                <MapPin size={16} className="mt-0.5 shrink-0 text-purple-600" />
                <span className="line-clamp-2 text-slate-700">{r.label}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

// 6 digit pincode field. Valid hone par backend se locality list laata hai.
export function PincodeSearch({ onResult }) {
  const [pin, setPin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const go = async (e) => {
    e?.preventDefault();
    if (!/^[1-9]\d{5}$/.test(pin)) return setError("6 digit ka sahi pincode daalo");
    setBusy(true);
    setError("");
    try {
      onResult(await geoApi.pincode(pin));
    } catch (err) {
      setError(msg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={go}>
      <div className="flex gap-2">
        <input
          value={pin}
          onChange={(e) => {
            setPin(e.target.value.replace(/\D/g, "").slice(0, 6));
            setError("");
          }}
          inputMode="numeric"
          placeholder="Enter 6-digit pincode"
          aria-label="Pincode"
          className="h-12 min-w-0 flex-1 rounded-full border border-slate-300 bg-white px-5 text-sm outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100"
        />
        <button disabled={busy} className="h-12 rounded-full bg-purple-600 px-6 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-60">
          {busy ? <Loader2 size={18} className="animate-spin" /> : "Check"}
        </button>
      </div>
      {error && <p className="mt-1.5 px-3 text-xs text-red-600">{error}</p>}
    </form>
  );
}
