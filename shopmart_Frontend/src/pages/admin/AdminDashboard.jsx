import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Clock, IndianRupee, Package, ShoppingBag, Users } from "lucide-react";
import { adminApi } from "../../services/adminService";
import { getErrorMessage } from "../../context/AuthContext";
import DashboardCard, { ErrorNote, Loader, PageHeader, Panel } from "../../components/dashboard/DashboardCard";
import BarChart from "../../components/dashboard/BarChart";
import DashboardTable, { Badge, ORDER_TONE } from "../../components/dashboard/DashboardTable";
import { fmtDate, inr, orderCustomer, orderNo, orderTotal, toSeries } from "../../components/dashboard/format";

const n = (v) => Number(v || 0).toLocaleString("en-IN");

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    adminApi.stats({ days: 14 }).then(setStats).catch((e) => setError(getErrorMessage(e)));
  }, []);

  if (!stats && !error) return <Loader />;

  const s = stats || {};
  const byStatus = s.ordersByStatus || {};
  const pending = byStatus.pending ?? 0;
  const top = toSeries(s.topProducts);
  const maxTop = Math.max(...top.map((t) => t.value), 1);

  const columns = [
    { key: "no", label: "Order", render: (o) => <span className="font-bold text-slate-900">{orderNo(o)}</span> },
    { key: "c", label: "Customer", render: orderCustomer },
    { key: "d", label: "Date", render: (o) => fmtDate(o.createdAt) },
    { key: "t", label: "Total", render: (o) => <b>{inr(orderTotal(o))}</b> },
    { key: "s", label: "Status", render: (o) => <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge> },
    { key: "v", label: "", render: (o) => <Link to={`/admin/orders/${o.id}`} className="text-sm font-bold text-indigo-600">View</Link> },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Admin Dashboard" subtitle="Aapke store ka poora hisaab" />
      <ErrorNote>{error && `Stats nahi mile: ${error}`}</ErrorNote>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <DashboardCard label="Total revenue" value={inr(s.revenue)} icon={IndianRupee} tone="emerald" />
        <DashboardCard label="Total orders" value={n(s.orders)} icon={ShoppingBag} tone="indigo" to="/admin/orders" />
        <DashboardCard label="Pending orders" value={n(pending)} icon={Clock} tone="amber" to="/admin/orders" />
        <DashboardCard label="Total products" value={n(s.products)} icon={Package} tone="sky" to="/admin/products" />
        <DashboardCard label="Total users" value={n(s.customers)} icon={Users} tone="rose" to="/admin/users" />
      </div>

      <Panel title="Monthly revenue (pichhle 12 mahine)">
        <BarChart data={toSeries(s.monthlyRevenue)} format={inr} height={220} />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Sales (pichhle 14 din)">
          <BarChart data={toSeries(s.salesByDay)} format={inr} color="bg-emerald-500" />
        </Panel>
        <Panel title="Orders by status">
          <BarChart data={toSeries(s.ordersByStatus)} color="bg-amber-500" />
        </Panel>
      </div>

      <Panel title="Recent orders" flush action={<Link to="/admin/orders" className="text-sm font-bold text-indigo-600">View all</Link>}>
        <DashboardTable columns={columns} rows={s.recentOrders || []} emptyText="Abhi koi order nahi" />
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Top products">
          {top.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-400">Abhi data nahi hai</p>
          ) : (
            <ul className="space-y-3">
              {top.map((t, i) => (
                <li key={`${t.label}${i}`} className="flex items-center gap-3 text-sm">
                  <span className="w-5 text-slate-400">{i + 1}</span>
                  <span className="w-36 shrink-0 truncate font-semibold text-slate-800">{t.label}</span>
                  <div className="h-2 flex-1 rounded-full bg-slate-100">
                    <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${(t.value / maxTop) * 100}%` }} />
                  </div>
                  <span className="w-10 text-right text-slate-500">{t.value}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <Panel title="Top categories">
          <BarChart data={toSeries(s.topCategories)} color="bg-indigo-500" height={170} />
        </Panel>
      </div>
    </div>
  );
}
