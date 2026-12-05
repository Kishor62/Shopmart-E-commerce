import { useEffect, useState } from "react";
import { adminApi } from "../../services/adminService";
import { getErrorMessage } from "../../context/AuthContext";
import BarChart from "../../components/admin/BarChart";
import { inr, toSeries } from "../../components/admin/format";

const RANGES = [
  { days: 7, label: "7 din" },
  { days: 30, label: "30 din" },
  { days: 90, label: "90 din" },
];

const Card = ({ title, children }) => (
  <section className="rounded-2xl border border-slate-200 bg-white p-5">
    <h2 className="mb-4 text-lg font-bold text-slate-900">{title}</h2>
    {children}
  </section>
);

export default function Analytics() {
  const [days, setDays] = useState(30);
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    setError("");
    adminApi
      .stats({ days })
      .then((s) => alive && setStats(s))
      .catch((e) => alive && setError(getErrorMessage(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [days]);

  const s = stats || {};
  const top = toSeries(s.topProducts);
  const maxTop = Math.max(...top.map((t) => t.value), 1);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-black text-slate-900">Analytics</h1>
        <div className="flex gap-2">
          {RANGES.map((r) => (
            <button
              key={r.days}
              onClick={() => setDays(r.days)}
              className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
                days === r.days ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
          Analytics nahi mile ({error}). Backend par <code>GET /admin/stats?days=30</code> chahiye.
        </p>
      )}
      {loading && <p className="text-sm text-slate-400">Loading...</p>}

      <Card title="Revenue">
        <BarChart data={toSeries(s.salesByDay ?? s.sales).slice(-30)} format={inr} height={220} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Orders by status">
          <BarChart data={toSeries(s.ordersByStatus)} color="bg-emerald-500" />
        </Card>
        <Card title="Top categories">
          <BarChart data={toSeries(s.topCategories)} color="bg-amber-500" />
        </Card>
      </div>

      <Card title="Top products">
        {top.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400">Abhi data nahi hai</p>
        ) : (
          <ul className="space-y-3">
            {top.map((t, i) => (
              <li key={`${t.label}${i}`} className="flex items-center gap-3 text-sm">
                <span className="w-6 text-slate-400">{i + 1}</span>
                <span className="w-48 shrink-0 truncate font-semibold text-slate-800">{t.label}</span>
                <div className="h-2 flex-1 rounded-full bg-slate-100">
                  <div className="h-2 rounded-full bg-indigo-500" style={{ width: `${(t.value / maxTop) * 100}%` }} />
                </div>
                <span className="w-16 text-right text-slate-500">{t.value}</span>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}
