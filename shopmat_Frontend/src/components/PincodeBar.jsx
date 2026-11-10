import { useState } from "react";
import { MapPin } from "lucide-react";

export const PIN_KEY = "shopmart_pincode";

export const getSavedPin = () => {
  try {
    return localStorage.getItem(PIN_KEY) || "";
  } catch {
    return "";
  }
};

// "Delivery at 801109   [Change]"  (pincode browser mein save hota hai)
export default function PincodeBar({ onChange }) {
  const [pin, setPin] = useState(getSavedPin);
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [err, setErr] = useState("");

  const save = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(value)) return setErr("Enter a valid 6 digit pincode");
    setPin(value);
    try {
      localStorage.setItem(PIN_KEY, value);
    } catch {
      /* private mode */
    }
    setEditing(false);
    setErr("");
    onChange?.(value);
  };

  if (editing) {
    return (
      <form onSubmit={save} className="flex flex-wrap items-center gap-2 bg-white px-4 py-4">
        <MapPin size={20} className="text-blue-600" />
        <input
          autoFocus
          inputMode="numeric"
          maxLength={6}
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter pincode"
          className="h-10 w-40 rounded-lg border border-slate-300 px-3 outline-none focus:border-blue-500"
        />
        <button className="h-10 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white">Apply</button>
        <button type="button" onClick={() => setEditing(false)} className="text-sm text-slate-500">
          Cancel
        </button>
        {err && <p className="w-full text-xs text-red-600">{err}</p>}
      </form>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-white px-4 py-4">
      <MapPin size={22} className="shrink-0 text-blue-600" />
      <p className="flex-1 text-[17px] font-semibold text-slate-900">
        {pin ? `Delivery at ${pin}` : "Add delivery pincode"}
      </p>
      <button
        onClick={() => {
          setValue(pin);
          setEditing(true);
        }}
        className="rounded-lg border border-slate-800 px-4 py-2 text-[15px] font-semibold text-slate-900"
      >
        {pin ? "Change" : "Add"}
      </button>
    </div>
  );
}
