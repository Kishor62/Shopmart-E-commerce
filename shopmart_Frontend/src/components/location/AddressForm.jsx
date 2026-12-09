import { useState } from "react";
import { Loader2, MapPin } from "lucide-react";
import LocationMap from "./LocationMap";
import { addressApi } from "../../services/addressService";

const TYPES = ["Home", "Work", "Other"];
const cls = (bad) => `mt-1 h-11 w-full rounded-lg border bg-white px-3 text-sm outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 ${bad ? "border-red-400" : "border-slate-300"}`;

// Component bahar define hai, warna har keystroke par input dobara bante aur focus chala jata
function Field({ k, label, half, f, set, errors, ...rest }) {
  return (
    <label className={`block text-sm font-semibold text-slate-800 ${half ? "" : "sm:col-span-2"}`}>
      {label}
      <input value={f[k]} onChange={set(k)} className={cls(errors[k])} {...rest} />
      {errors[k] && <span className="text-xs font-normal text-red-600">{errors[k]}</span>}
    </label>
  );
}

// initial: map se aaya draft ya edit hone wala address. Server ko sirf address ke fields jaate hain.
export default function AddressForm({ initial = {}, editingId, onSaved, onChangeOnMap }) {
  const [f, setF] = useState({
    fullName: initial.fullName || "",
    phone: initial.phone || "",
    pincode: initial.pincode || "",
    houseNumber: initial.houseNumber || "",
    street: initial.street || "",
    locality: initial.locality || "",
    landmark: initial.landmark || "",
    city: initial.city || "",
    state: initial.state || "",
    addressType: initial.addressType || "Home",
    latitude: initial.latitude ?? null,
    longitude: initial.longitude ?? null,
    isDefault: !!initial.isDefault,
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (k) => (e) => {
    setF((p) => ({ ...p, [k]: e.target.value }));
    setErrors((p) => ({ ...p, [k]: undefined }));
  };

  const check = () => {
    const e = {};
    if (f.fullName.trim().length < 2) e.fullName = "Naam likho";
    if (!/^[6-9]\d{9}$/.test(f.phone.replace(/\D/g, "").slice(-10)) || f.phone.replace(/\D/g, "").length < 10) e.phone = "10 digit ka sahi mobile number";
    if (!/^[1-9]\d{5}$/.test(f.pincode)) e.pincode = "6 digit ka pincode";
    if (!f.houseNumber.trim()) e.houseNumber = "House / flat number likho";
    if (!f.street.trim()) e.street = "Street / area likho";
    if (!f.city.trim()) e.city = "City likho";
    if (!f.state.trim()) e.state = "State likho";
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = check();
    setErrors(e);
    setFormError("");
    if (Object.keys(e).length) return;
    setBusy(true);
    try {
      const body = { ...f, phone: f.phone.replace(/\D/g, "").slice(-10) };
      const res = editingId ? await addressApi.update(editingId, body) : await addressApi.create(body);
      onSaved(res);
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setErrors(data.errors);
      setFormError(data?.message || "Address save nahi ho paya. Dobara try karo.");
    } finally {
      setBusy(false);
    }
  };

  const hasPos = f.latitude != null && f.longitude != null;
  const p = { f, set, errors };
  return (
    <form onSubmit={submit} className="grid gap-5 md:grid-cols-[1fr_16rem]">
      <div className="grid gap-3 sm:grid-cols-2">
        <Field k="fullName" label="Full Name" half autoComplete="name" maxLength={80} {...p} />
        <Field k="phone" label="Mobile Number" half type="tel" inputMode="numeric" autoComplete="tel" maxLength={14} placeholder="10 digit number" {...p} />
        <Field k="pincode" label="Pincode" half inputMode="numeric" maxLength={6} {...p} />
        <Field k="houseNumber" label="House No. / Flat No." half maxLength={80} {...p} />
        <Field k="street" label="Street / Area" maxLength={160} {...p} />
        <Field k="locality" label="Locality" half maxLength={80} {...p} />
        <Field k="landmark" label="Landmark (optional)" half maxLength={80} {...p} />
        <Field k="city" label="City" half maxLength={60} {...p} />
        <Field k="state" label="State" half maxLength={60} {...p} />

        <div className="sm:col-span-2">
          <p className="text-sm font-semibold text-slate-800">Address Type</p>
          <div className="mt-1 flex gap-2">
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setF((p) => ({ ...p, addressType: t }))}
                className={`rounded-full px-5 py-2 text-sm font-bold ${f.addressType === t ? "bg-purple-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-300"}`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <label className="flex items-center gap-2 text-sm text-slate-700 sm:col-span-2">
          <input type="checkbox" checked={f.isDefault} onChange={(e) => setF((p) => ({ ...p, isDefault: e.target.checked }))} className="h-4 w-4 accent-purple-600" />
          Isko default address bana do
        </label>

        {formError && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600 sm:col-span-2">{formError}</p>}

        <button disabled={busy} className="flex h-12 items-center justify-center gap-2 rounded-lg bg-purple-600 text-sm font-bold text-white hover:bg-purple-700 disabled:opacity-60 sm:col-span-2">
          {busy && <Loader2 size={18} className="animate-spin" />} Save Address
        </button>
      </div>

      {/* Chuni hui location ka preview */}
      <aside className="order-first md:order-none">
        <p className="mb-1 text-sm font-semibold text-slate-800">Delivery location</p>
        {hasPos ? (
          <LocationMap position={{ lat: f.latitude, lon: f.longitude }} readOnly height="11rem" className="border border-slate-200" />
        ) : (
          <div className="grid h-44 place-items-center rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-xs text-slate-500">
            Map par location abhi nahi chuni (optional)
          </div>
        )}
        {onChangeOnMap && (
          <button type="button" onClick={() => onChangeOnMap(f)} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-purple-700">
            <MapPin size={15} /> {hasPos ? "Map par badlo" : "Map par location chuno"}
          </button>
        )}
      </aside>
    </form>
  );
}
