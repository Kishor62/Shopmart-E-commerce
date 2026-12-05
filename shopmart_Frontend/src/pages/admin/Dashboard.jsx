import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { IndianRupee, Package, ShoppingBag, Users } from "lucide-react";
import { adminApi } from "../../services/adminService";
import { getErrorMessage } from "../../context/AuthContext";
import StatsCard from "../../components/admin/StatsCard";
import BarChart from "../../components/admin/BarChart";
import DataTable, { Badge, ORDER_TONE } from "../../components/admin/DataTable";
import { fmtDate, inr, orderCustomer, orderNo, orderTotal, toSeries } from "../../components/admin/format";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    Promise.allSettled([adminApi.stats(), adminApi.orders.list({ page: 1, limit: 6 })]).then(([s, o]) => {
      if (!alive) return;
      if (s.status === "fulfilled") setStats(s.value);
      else setError(getErrorMessage(s.reason));
      if (o.status === "fulfilled") setOrders(o.value.items);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const s = stats || {};
  const sales = toSeries(s.salesByDay ?? s.sales).slice(-14);

  const cols = [
    { key: "no", label: "Order", render: (o) => <span className="font-bold text-slate-900">{orderNo(o)}</span> },
    { key: "c", label: "Customer", render: orderCustomer },
    { key: "d", label: "Date", render: (o) => fmtDate(o.createdAt) },
    { key: "t", label: "Total", render: (o) => <b>{inr(orderTotal(o))}</b> },
    { key: "s", label: "Status", render: (o) => <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge> },
  ];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-black text-slate-900">Dashboard</h1>

      {error && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          Stats nahi mile ({error}). Backend par <code>GET /admin/stats</code> chahiye. Neeche ke orders alag se aate hain.
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatsCard label="Revenue" value={inr(s.revenue ?? s.totalRevenue)} icon={IndianRupee} tone="emerald" />
        <StatsCard label="Orders" value={(s.orders ?? s.totalOrders ?? 0).toLocaleString("en-IN")} icon={ShoppingBag} tone="indigo" />
        <StatsCard label="Customers" value={(s.customers ?? s.totalUsers ?? 0).toLocaleString("en-IN")} icon={Users} tone="sky" />
        <StatsCard label="Products" value={(s.products ?? s.totalProducts ?? 0).toLocaleString("en-IN")} icon={Package} tone="amber" />
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h2 className="mb-4 text-lg font-bold text-slate-900">Sales (last 14 days)</h2>
        <BarChart data={sales} format={inr} />
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white">
        <div className="flex items-center justify-between px-5 pt-5">
          <h2 className="text-lg font-bold text-slate-900">Recent orders</h2>
          <Link to="/admin/orders" className="text-sm font-bold text-indigo-600">
            View all
          </Link>
        </div>
        <DataTable columns={cols} rows={orders} loading={loading} emptyText="Abhi koi order nahi" />
      </section>
    </div>
  );
}
