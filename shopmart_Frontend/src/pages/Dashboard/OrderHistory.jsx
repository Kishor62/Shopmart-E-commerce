import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package } from "lucide-react";
import { api } from "../../api";
import { getErrorMessage } from "../../context/AuthContext";
import { inr } from "../../lib/cartMath";
import { Skeleton } from "../../components/Skeleton";

const STATUS = {
  created: ["Placed", "bg-blue-100 text-blue-700"],
  confirmed: ["Confirmed", "bg-indigo-100 text-indigo-700"],
  shipped: ["Shipped", "bg-amber-100 text-amber-700"],
  delivered: ["Delivered", "bg-emerald-100 text-emerald-700"],
  cancelled: ["Cancelled", "bg-red-100 text-red-700"],
};
const PAY = { pending: "Payment pending", paid: "Paid", failed: "Payment failed", refunded: "Refunded" };

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(async (p) => {
    try {
      const r = await api.get("/orders/mine", { params: { page: p, limit: 10 } });
      setOrders((old) => (p === 1 ? r.data.orders : [...old, ...r.data.orders]));
      setPages(r.data.pages || 1);
      setPage(p);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(1);
  }, [load]);

  const cancel = async (id) => {
    if (!window.confirm("Ye order cancel karna hai?")) return;
    setBusyId(id);
    try {
      const r = await api.patch(`/orders/${id}/cancel`);
      setOrders((l) => l.map((o) => (o.id === id ? r.data.order : o)));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <h1 className="mb-4 text-2xl font-black text-slate-900">My Orders</h1>
      {error && <p className="mb-3 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}

      {loading ? (
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <Skeleton key={i} className="h-40" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="py-20 text-center">
          <Package size={56} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-800">Abhi tak koi order nahi</p>
          <Link to="/products" className="mt-4 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white">
            Shopping karo
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((o) => {
            const [label, cls] = STATUS[o.orderStatus] || [o.orderStatus, "bg-slate-100 text-slate-700"];
            const canCancel = !["shipped", "delivered", "cancelled"].includes(o.orderStatus);
            return (
              <article key={o.id} className="overflow-hidden rounded-2xl bg-white">
                <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 text-sm">
                  <div>
                    <p className="font-mono text-xs text-slate-500">#{String(o.id).slice(-8).toUpperCase()}</p>
                    <p className="text-slate-500">
                      {new Date(o.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </p>
                  </div>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${cls}`}>{label}</span>
                </header>

                <div className="divide-y divide-slate-50 px-4">
                  {o.items.map((i) => (
                    <Link key={i.product} to={`/product/${i.product}`} className="flex items-center gap-3 py-3">
                      <img src={i.thumbnail} alt="" className="h-16 w-16 rounded-lg border border-slate-100 bg-slate-50 object-contain" />
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-1 text-[15px] text-slate-800">{i.title}</p>
                        <p className="text-sm text-slate-500">
                          Qty {i.quantity} × {inr(i.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>

                <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 px-4 py-3">
                  <div className="text-sm">
                    <p className="font-bold text-slate-900">Total {inr(o.totalAmount)}</p>
                    <p className="text-slate-500">
                      {o.paymentMethod === "cod" ? "Cash on Delivery" : "Online"} · {PAY[o.paymentStatus] || o.paymentStatus}
                    </p>
                  </div>
                  {canCancel && (
                    <button
                      onClick={() => cancel(o.id)}
                      disabled={busyId === o.id}
                      className="rounded-lg border border-rose-300 px-4 py-2 text-sm font-semibold text-rose-600 disabled:opacity-50"
                    >
                      {busyId === o.id ? "Cancelling..." : "Cancel order"}
                    </button>
                  )}
                </footer>
              </article>
            );
          })}

          {page < pages && (
            <button onClick={() => load(page + 1)} className="w-full rounded-xl border border-slate-300 bg-white py-3 font-semibold text-blue-600">
              Aur orders dikhao
            </button>
          )}
        </div>
      )}
    </div>
  );
}
