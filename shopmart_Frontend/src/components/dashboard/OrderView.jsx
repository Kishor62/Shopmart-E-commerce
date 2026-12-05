import { Link } from "react-router-dom";
import { Check, CreditCard, MapPin, XCircle } from "lucide-react";
import { Panel } from "./DashboardCard";
import { Badge, ORDER_TONE } from "./DashboardTable";
import {
  TIMELINE,
  addressLines,
  fmtDateTime,
  inr,
  itemImage,
  itemName,
  itemPrice,
  itemProductId,
  itemQty,
  orderAddress,
  orderItems,
  orderNo,
  orderPayment,
  orderTotal,
  paymentTone,
  titleCase,
} from "./format";

const num = (v) => (typeof v === "number" && Number.isFinite(v) ? v : null);

// Ek order ka poora view. User aur Admin dono ke OrderDetails isi ko use karte hain.
// `actions` mein status select / cancel button jaisi cheezein bahar se aati hain.
export default function OrderView({ order, actions }) {
  const o = order;
  const items = orderItems(o);
  const pay = orderPayment(o);
  const cancelled = o.status === "cancelled";
  const step = TIMELINE.indexOf(o.status);
  const lines = addressLines(orderAddress(o));

  const subtotal = num(o.itemsPrice) ?? num(o.subtotal) ?? items.reduce((s, i) => s + itemPrice(i) * itemQty(i), 0);
  const shipping = num(o.shippingPrice) ?? num(o.shippingFee) ?? (typeof o.shipping === "number" ? o.shipping : null);
  const discount = num(o.discount) ?? num(o.discountAmount);

  return (
    <div className="space-y-4">
      <Panel>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-sm text-slate-500">Order</p>
            <p className="text-2xl font-black text-slate-900">{orderNo(o)}</p>
            <p className="text-sm text-slate-500">{fmtDateTime(o.createdAt)}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge>
            <Badge tone={paymentTone(pay.status)}>Payment: {pay.status}</Badge>
          </div>
        </div>
        {actions && <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-slate-100 pt-4">{actions}</div>}
      </Panel>

      {/* Track order */}
      <Panel title="Order track karo" className="scroll-mt-20" >
        <div id="track" />
        {cancelled ? (
          <p className="flex items-center gap-2 text-sm font-semibold text-rose-600">
            <XCircle size={18} /> Ye order cancel ho chuka hai.
          </p>
        ) : (
          <ol className="grid grid-cols-4 gap-2">
            {TIMELINE.map((s, i) => {
              const done = i <= step;
              return (
                <li key={s} className="flex flex-col items-center text-center">
                  <div className="flex w-full items-center">
                    <div className={`h-1 flex-1 ${i === 0 ? "bg-transparent" : i <= step ? "bg-emerald-500" : "bg-slate-200"}`} />
                    <div className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black ${done ? "bg-emerald-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                      {done ? <Check size={16} /> : i + 1}
                    </div>
                    <div className={`h-1 flex-1 ${i === TIMELINE.length - 1 ? "bg-transparent" : i < step ? "bg-emerald-500" : "bg-slate-200"}`} />
                  </div>
                  <p className={`mt-2 text-xs font-bold capitalize ${done ? "text-slate-900" : "text-slate-400"}`}>{s}</p>
                </li>
              );
            })}
          </ol>
        )}
      </Panel>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title={`Products (${items.length})`} className="lg:col-span-2">
          {items.length === 0 ? (
            <p className="text-sm text-slate-400">Is order mein products ki detail nahi mili.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {items.map((i, idx) => {
                const pid = itemProductId(i);
                const row = (
                  <div className="flex items-center gap-3 py-3">
                    <img src={itemImage(i)} alt="" className="h-14 w-14 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-contain" />
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-sm font-semibold text-slate-900">{itemName(i)}</p>
                      <p className="text-xs text-slate-500">
                        {inr(itemPrice(i))} x {itemQty(i)}
                      </p>
                    </div>
                    <b className="text-sm text-slate-900">{inr(itemPrice(i) * itemQty(i))}</b>
                  </div>
                );
                return <li key={`${pid}${idx}`}>{pid ? <Link to={`/product/${pid}`}>{row}</Link> : row}</li>;
              })}
            </ul>
          )}

          <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-sm">
            <div className="flex justify-between text-slate-600"><dt>Subtotal</dt><dd>{inr(subtotal)}</dd></div>
            {discount ? <div className="flex justify-between text-emerald-600"><dt>Discount</dt><dd>- {inr(discount)}</dd></div> : null}
            {shipping !== null && <div className="flex justify-between text-slate-600"><dt>Delivery</dt><dd>{shipping === 0 ? "Free" : inr(shipping)}</dd></div>}
            <div className="flex justify-between text-base font-black text-slate-900"><dt>Total</dt><dd>{inr(orderTotal(o))}</dd></div>
          </dl>
        </Panel>

        <div className="space-y-4">
          <Panel title="Delivery address">
            {lines.length ? (
              <div className="flex gap-2 text-sm text-slate-700">
                <MapPin size={18} className="mt-0.5 shrink-0 text-indigo-600" />
                <div>{lines.map((l, i) => <p key={i} className={i === 0 ? "font-bold text-slate-900" : ""}>{l}</p>)}</div>
              </div>
            ) : (
              <p className="text-sm text-slate-400">Address nahi mila.</p>
            )}
          </Panel>

          <Panel title="Payment">
            <div className="flex gap-2 text-sm text-slate-700">
              <CreditCard size={18} className="mt-0.5 shrink-0 text-indigo-600" />
              <div>
                <p className="font-semibold capitalize">{pay.method ? titleCase(pay.method) : "—"}</p>
                <p className="capitalize text-slate-500">Status: {pay.status}</p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
