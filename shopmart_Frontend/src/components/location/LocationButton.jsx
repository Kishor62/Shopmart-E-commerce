import { MapPin } from "lucide-react";
import { useLocationCtx } from "../../context/LocationContext";

// Navbar mein lagao:  <LocationButton />
// Click par location popup khulta hai. Delivery location badalte hi ye apne aap update ho jata hai.
export default function LocationButton({ className = "" }) {
  const { label, openSelector } = useLocationCtx();
  return (
    <button
      type="button"
      onClick={() => openSelector()}
      aria-label="Delivery location badlo"
      className={`flex max-w-[11rem] items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-slate-100 sm:max-w-[15rem] ${className}`}
    >
      <MapPin size={20} className="shrink-0 text-purple-600" />
      <span className="min-w-0 leading-tight">
        <span className="block text-[11px] text-slate-500">Delivering to</span>
        <span className="block truncate text-sm font-bold text-slate-900">{label || "Select location"}</span>
      </span>
    </button>
  );
}
