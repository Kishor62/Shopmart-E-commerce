import { Briefcase, Home, MapPin, Pencil, Star, Trash2 } from "lucide-react";
import { formatAddress } from "../../services/addressService";

const ICON = { Home, Work: Briefcase, Other: MapPin };

export default function SavedAddressCard({ address: a, selected = false, onSelect, onEdit, onDelete, onDefault, compact = false }) {
  const Icon = ICON[a.addressType] || MapPin;
  return (
    <div className={`rounded-xl border bg-white p-4 transition ${selected ? "border-purple-600 ring-2 ring-purple-100" : "border-slate-200"}`}>
      <div className="flex items-start gap-3">
        <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-purple-50 text-purple-600">
          <Icon size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <b className="text-sm text-slate-900">{a.fullName}</b>
            <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">{a.addressType}</span>
            {a.isDefault && (
              <span className="inline-flex items-center gap-1 rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-bold text-purple-700">
                <Star size={11} /> Default
              </span>
            )}
            {selected && <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Delivering here</span>}
          </div>
          <p className="mt-1 text-sm text-slate-600">{formatAddress(a)}</p>
          <p className="mt-0.5 text-xs text-slate-500">Mobile: {a.phone}</p>
        </div>
      </div>

      {!compact && (onSelect || onEdit || onDelete || onDefault) && (
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 border-t border-slate-100 pt-3 text-sm font-bold">
          {onSelect && !selected && <button onClick={() => onSelect(a)} className="text-purple-700">Select</button>}
          {onEdit && (
            <button onClick={() => onEdit(a)} className="inline-flex items-center gap-1 text-slate-700">
              <Pencil size={14} /> Edit
            </button>
          )}
          {onDefault && !a.isDefault && <button onClick={() => onDefault(a)} className="text-slate-700">Set as default</button>}
          {onDelete && (
            <button onClick={() => onDelete(a)} className="ml-auto inline-flex items-center gap-1 text-red-600">
              <Trash2 size={14} /> Delete
            </button>
          )}
        </div>
      )}
    </div>
  );
}
