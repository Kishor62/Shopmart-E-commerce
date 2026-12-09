import { Link } from "react-router-dom";
import { ChevronRight } from "lucide-react";
import { Badge, ORDER_TONE } from "../dashboard/DashboardTable";
import { fmtDate, inr, itemImage, itemName, itemProductId, orderItems, orderNo, orderTotal } from "../dashboard/format";

// My Orders ki ek card: product, order id, price, aur status ke hisaab se button
//   delivered -> Leave Review,  cancelled -> View details,  baaki -> Track Order
export default function OrderCard({ order: o }) {
  const items = orderItems(o);
  const first = items[0];
  const id = o.id ?? o._id;
  const status = String(o.status || "").toLowerCase();
  const delivered = status === "delivered";
  const cancelled = /cancel/.test(status);
  const productId = first ? itemProductId(first) : null;

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4">
      <Link to={`/dashboard/orders/${id}`} className="flex items-start gap-3">
        <div className="relative h-16 w-16 shrink-0 sm:h-20 sm:w-20">
          {first && itemImage(first) ? (
            <img src={itemImage(first)} alt="" className="h-full w-full rounded-xl bg-slate-100 object-cover" />
          ) : (
            <div className="h-full w-full rounded-xl bg-slate-100" />
          )}
          {items.length > 1 && <span className="absolute -bottom-1 -right-1 rounded-full bg-slate-900 px-1.5 py-0.5 text-[10px] font-bold text-white">+{items.length - 1}</span>}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm font-bold text-slate-900">{first ? itemName(first) : "Order"}</h3>
            <b className="shrink-0 text-sm text-slate-900">{inr(orderTotal(o))}</b>
          </div>
          <p className="mt-0.5 text-xs text-slate-500">Order {orderNo(o)} · {fmtDate(o.createdAt)}</p>
          <div className="mt-1.5">
            <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge>
          </div>
        </div>
      </Link>

      <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-slate-50 px-3 py-2.5">
        <p className="text-xs text-slate-500">
          {delivered ? "Jo product mila uske liye rating do." : cancelled ? "Ye order cancel ho chuka hai." : "Order ka haal dekho."}
        </p>
        {delivered && productId ? (
          <Link to={`/product/${productId}#reviews`} className="shrink-0 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700">
            Leave Review
          </Link>
        ) : cancelled ? (
          <Link to={`/dashboard/orders/${id}`} className="inline-flex shrink-0 items-center gap-0.5 text-xs font-bold text-indigo-600">
            View details <ChevronRight size={14} />
          </Link>
        ) : (
          <Link to={`/dashboard/orders/${id}/track`} className="shrink-0 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-indigo-700">
            Track Order
          </Link>
        )}
      </div>
    </article>
  );
}
