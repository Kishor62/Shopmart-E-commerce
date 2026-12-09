import { Check, CreditCard, PackageCheck, PackageOpen, ShieldCheck, Truck, X } from "lucide-react";
import { fmtDateTime } from "../dashboard/format";

// Order ka status -> kaun sa step chal raha hai
const INDEX = { pending: 0, placed: 0, processing: 0, confirmed: 1, shipped: 2, "out-for-delivery": 2, out_for_delivery: 2, delivered: 3 };
const STEPS = [
  { key: "pending", title: "Order Placed", icon: PackageOpen, dateField: "createdAt", wait: "Order mil gaya" },
  { key: "confirmed", title: "Order Confirmed", icon: ShieldCheck, wait: "Seller confirm karega" },
  { key: "shipped", title: "Shipped", icon: Truck, wait: "Jald ship hoga" },
  { key: "delivered", title: "Delivered", icon: PackageCheck, dateField: "deliveredAt", wait: "Aapke ghar tak pahunchega" },
];

// History ho to (statusHistory / history / timeline) us se har step ki tareekh nikalta hai, nahi to jo fields hain unse.
const history = (o) => o.statusHistory ?? o.history ?? o.timeline ?? [];
const when = (o, step) => {
  const h = history(o).find((x) => String(x.status).toLowerCase() === step.key);
  return h?.at ?? h?.date ?? h?.createdAt ?? h?.timestamp ?? (step.dateField ? o[step.dateField] : null) ?? null;
};

export default function TrackingTimeline({ order }) {
  const status = String(order.status || "pending").toLowerCase();
  const cancelled = /cancel/.test(status);
  const current = cancelled ? 0 : INDEX[status] ?? 0;
  const pay = order.paymentStatus ?? order.payment?.status ?? (order.isPaid === true ? "paid" : order.isPaid === false ? "unpaid" : null);

  const steps = cancelled
    ? [STEPS[0], { key: "cancelled", title: "Order Cancelled", icon: X, wait: "", dateOverride: order.cancelledAt ?? order.updatedAt }]
    : STEPS;

  return (
    <ol className="relative">
      {steps.map((s, i) => {
        const isCancel = s.key === "cancelled";
        const done = isCancel || i <= current;
        const now = !cancelled && i === current && status !== "delivered";
        const at = isCancel ? s.dateOverride : when(order, s);
        const Icon = done && !isCancel && !now ? Check : s.icon;
        const last = i === steps.length - 1;
        return (
          <li key={s.key} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && <span className={`absolute left-[19px] top-10 h-[calc(100%-2.5rem)] w-0.5 ${i < current && !cancelled ? "bg-indigo-500" : "border-l-2 border-dashed border-slate-200 bg-transparent"} ${cancelled ? "border-slate-200" : ""}`} />}
            <span
              className={`relative z-10 grid h-10 w-10 shrink-0 place-items-center rounded-full ${
                isCancel ? "bg-rose-500 text-white" : done ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-400"
              } ${now ? "ring-4 ring-indigo-100" : ""}`}
            >
              <Icon size={18} />
            </span>
            <div className="min-w-0 pt-0.5">
              <p className={`text-sm font-bold ${done ? "text-slate-900" : "text-slate-400"}`}>{s.title}</p>
              <p className="text-xs text-slate-500">{done && at ? fmtDateTime(at) : done ? (now ? "Abhi yahan hai" : "Ho gaya") : s.wait}</p>
            </div>
          </li>
        );
      })}
      {pay && (
        <li className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">
          <CreditCard size={14} /> Payment: <b className="capitalize text-slate-800">{String(pay)}</b>
        </li>
      )}
    </ol>
  );
}
