import { Link } from "react-router-dom";
import { Star } from "lucide-react";
import { inr } from "../lib/cartMath";

// Ek product ka card (Home, listing, related - sab jagah chalega)
export default function ProductCard({ p, className = "" }) {
  const off = Math.round(p.discountPercentage || 0);
  return (
    <Link
      to={`/product/${p.id}`}
      className={`group block overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-lg ${className}`}
    >
      <div className="relative aspect-square bg-slate-50">
        <img
          src={p.thumbnail || p.images?.[0]}
          alt={p.title}
          loading="lazy"
          className="h-full w-full object-contain p-3 transition duration-300 group-hover:scale-105"
        />
        {off > 0 && (
          <span className="absolute left-2 top-2 rounded-md bg-rose-500 px-1.5 py-0.5 text-[11px] font-bold text-white">
            {off}% OFF
          </span>
        )}
      </div>
      <div className="p-3">
        <p className="line-clamp-2 min-h-[2.5rem] text-[13px] leading-snug text-slate-700">{p.title}</p>
        <p className="mt-1.5 flex items-baseline gap-1.5">
          <span className="text-base font-bold text-slate-900">{inr(p.finalPrice ?? p.price)}</span>
          {off > 0 && <span className="text-xs text-slate-400 line-through">{inr(p.price)}</span>}
        </p>
        {p.rating > 0 && (
          <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-emerald-600 px-1.5 py-0.5 text-[11px] font-semibold text-white">
            {p.rating.toFixed(1)} <Star size={10} className="fill-white" />
          </span>
        )}
      </div>
    </Link>
  );
}
