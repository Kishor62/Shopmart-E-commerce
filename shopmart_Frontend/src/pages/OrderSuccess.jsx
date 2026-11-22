import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";
import { api } from "../api";
import { inr } from "../lib/cartMath";

export default function OrderSuccess() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);

  useEffect(() => {
    api
      .get(`/orders/${id}`)
      .then((res) => setOrder(res.data.order))
      .catch(() => {});
  }, [id]);

  return (
    <div className="grid min-h-screen place-items-center bg-slate-100 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 text-center shadow-sm">
        <CheckCircle2 size={64} className="mx-auto text-emerald-500" />
        <h1 className="mt-4 text-2xl font-bold text-slate-900">Order placed!</h1>
        <p className="mt-1 text-slate-500">Thank you for shopping with ShopMart.</p>

        {order && (
          <div className="mt-6 space-y-2 rounded-xl bg-slate-50 p-4 text-left text-[15px]">
            <p className="flex justify-between">
              <span className="text-slate-500">Order ID</span>
              <span className="font-mono text-xs">{String(order.id).slice(-8).toUpperCase()}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-500">Amount</span>
              <span className="font-semibold">{inr(order.totalAmount)}</span>
            </p>
            <p className="flex justify-between">
              <span className="text-slate-500">Payment</span>
              <span className="font-semibold">
                {order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentStatus === "paid" ? "Paid online" : "Pending"}
              </span>
            </p>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <Link to="/order-history" className="flex-1 rounded-xl border border-slate-300 py-3 font-semibold text-slate-800">
            My orders
          </Link>
          <Link to="/products" className="flex-1 rounded-xl bg-blue-600 py-3 font-semibold text-white">
            Continue shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
