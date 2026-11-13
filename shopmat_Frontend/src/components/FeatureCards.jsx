// src/components/FeatureCards.jsx
// Row of cards shown under the banner (Diwali, New launches, Offers...) - managed from admin dashboard.
import SmartLink from "./SmartLink";
import { Skeleton } from "./Skeleton";

export default function FeatureCards({ cards = [], loading = false }) {
  if (loading) {
    return (
      <div className="flex gap-4 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className="h-32 w-28 shrink-0 sm:h-40 sm:w-36" />
        ))}
      </div>
    );
  }
  if (!cards.length) return null;

  return (
    <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {cards.map((c) => (
        <SmartLink
          key={c.id}
          to={c.link}
          className="w-28 shrink-0 text-center text-[13px] font-semibold text-slate-800 transition active:scale-95 sm:w-36"
        >
          <div className="relative mb-2 aspect-square overflow-hidden rounded-2xl bg-indigo-50">
            <img src={c.image} alt={c.title} loading="lazy" className="h-full w-full object-cover" />
            {c.badge && (
              <span className="absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-emerald-600 px-2 py-0.5 text-[10px] font-bold tracking-wide text-white">
                {c.badge}
              </span>
            )}
          </div>
          <span className="line-clamp-2">{c.title}</span>
        </SmartLink>
      ))}
    </div>
  );
}
