import { useState } from "react";
import { BadgePercent, ChevronDown } from "lucide-react";
import { inr } from "../../lib/cartMath";

// "Price Details (1 Item)" box. collapsible = step 3 jaisa band/khulne wala.
export default function PriceDetails({ totals, collapsible = false, id }) {
  const [open, setOpen] = useState(!collapsible);
  const title = `Price Details (${totals.count} ${totals.count === 1 ? "Item" : "Items"})`;

  return (
    <section id={id} className="bg-white p-4 sm:rounded-2xl sm:p-5">
      {collapsible ? (
        <button
          onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between"
        >
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <ChevronDown
            size={22}
            className={`transition-transform ${open ? "rotate-180" : ""}`}
          />
        </button>
      ) : (
        <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
      )}

      {open && (
        <>
          <dl className="mt-5 space-y-4 text-[15px]">
            <div className="flex justify-between">
              <dt className="border-b border-dashed border-slate-400 text-slate-600">
                Product Price
              </dt>
              <dd className="text-slate-900">+ {inr(totals.mrpTotal)}</dd>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-emerald-700">
                <dt className="border-b border-dashed border-emerald-500">
                  Total Discounts
                </dt>
                <dd>- {inr(totals.discount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="border-b border-dashed border-slate-400 text-slate-600">
                Delivery Charges
              </dt>
              <dd
                className={
                  totals.shipping === 0
                    ? "font-semibold text-emerald-700"
                    : "text-slate-900"
                }
              >
                {totals.shipping === 0 ? "FREE" : `+ ${inr(totals.shipping)}`}
              </dd>
            </div>
          </dl>

          <div className="mt-4 flex items-center justify-between border-t border-slate-200 pt-4 text-lg font-semibold">
            <span>Order Total</span>
            <span>{inr(totals.orderTotal)}</span>
          </div>

          {totals.discount > 0 && (
            <div className="mt-4 flex items-center justify-center gap-2 rounded-lg bg-emerald-50 px-3 py-3 text-[15px] font-medium text-emerald-800">
              <BadgePercent size={20} className="text-emerald-600" />
              Yay! Your total discount is {inr(totals.discount)}
            </div>
          )}
        </>
      )}
    </section>
  );
}
