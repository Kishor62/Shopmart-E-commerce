import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Clock, Heart, MapPin, Package, Settings as Cog, ShoppingBag } from "lucide-react";
import { useAuth, getErrorMessage } from "../../context/AuthContext";
import { accountApi } from "../../services/accountService";
import DashboardCard, { EmptyState, ErrorNote, Loader, Panel, btnGhost } from "../../components/dashboard/DashboardCard";
import DashboardTable, { Badge, ORDER_TONE } from "../../components/dashboard/DashboardTable";
import Avatar from "../../components/dashboard/Avatar";
import { addressLines, fmtDate, inr, orderNo, orderPayment, orderTotal, paymentTone } from "../../components/dashboard/format";

const DONE = ["delivered"];
const CLOSED = ["delivered", "cancelled"];

export default function UserDashboard() {
  const { user: authUser } = useAuth();
  const [me, setMe] = useState(null);
  const [orders, setOrders] = useState({ items: [], total: 0 });
  const [wish, setWish] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.allSettled([accountApi.me(), accountApi.myOrders({ page: 1, limit: 50 }), accountApi.wishlist()]).then(([m, o, w]) => {
      if (!alive) return;
      if (m.status === "fulfilled") setMe(m.value);
      if (o.status === "fulfilled") setOrders(o.value);
      else setError(getErrorMessage(o.reason));
      if (w.status === "fulfilled") setWish(w.value);
      setLoading(false);
    });
    return () => {
      alive = false;
    };
  }, []);

  const user = me || authUser;
  const list = orders.items;
  const total = orders.total ?? list.length;
  const pending = list.filter((o) => !CLOSED.includes(o.status)).length;
  const completed = list.filter((o) => DONE.includes(o.status)).length;
  const addresses = user?.addresses || [];
  const defaultAddr = addresses.find((a) => a.isDefault) || addresses[0];

  const columns = [
    { key: "no", label: "Order", render: (o) => <span className="font-bold text-slate-900">{orderNo(o)}</span> },
    { key: "d", label: "Date", render: (o) => fmtDate(o.createdAt) },
    { key: "t", label: "Total", render: (o) => <b>{inr(orderTotal(o))}</b> },
    { key: "p", label: "Payment", render: (o) => { const p = orderPayment(o).status; return <Badge tone={paymentTone(p)}>{p}</Badge>; } },
    { key: "s", label: "Status", render: (o) => <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge> },
    { key: "v", label: "", render: (o) => <Link to={`/dashboard/orders/${o.id ?? o._id}`} className="text-sm font-bold text-indigo-600">View</Link> },
  ];

  if (loading) return <Loader />;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 p-5 text-white">
        <Avatar user={user} size={64} className="ring-2 ring-white/40" />
        <div className="min-w-0">
          <p className="text-sm text-indigo-100">Namaste,</p>
          <h1 className="truncate text-2xl font-black">{user?.name || "Customer"}</h1>
          <p className="truncate text-sm text-indigo-100">{user?.email}{user?.phone ? ` · ${user.phone}` : ""}</p>
        </div>
        <Link to="/dashboard/profile" className="ml-auto hidden shrink-0 rounded-lg bg-white/15 px-4 py-2 text-sm font-bold hover:bg-white/25 sm:block">
          Profile dekho
        </Link>
      </div>

      <ErrorNote>{error}</ErrorNote>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <DashboardCard label="Total orders" value={total} icon={ShoppingBag} tone="indigo" to="/dashboard/orders" />
        <DashboardCard label="Pending orders" value={pending} icon={Clock} tone="amber" hint="Abhi deliver nahi hue" to="/dashboard/orders" />
        <DashboardCard label="Completed orders" value={completed} icon={CheckCircle2} tone="emerald" to="/dashboard/orders" />
        <DashboardCard label="Wishlist" value={wish.length} icon={Heart} tone="rose" to="/dashboard/wishlist" />
      </div>

      <Panel title="Recent orders" flush action={<Link to="/dashboard/orders" className="text-sm font-bold text-indigo-600">View all</Link>}>
        {list.length === 0 ? (
          <EmptyState icon={Package} title="Abhi tak koi order nahi" text="Jab aap kuch kharidoge, wo yahan dikhega." action={<Link to="/products" className={btnGhost}>Shopping shuru karo</Link>} />
        ) : (
          <DashboardTable columns={columns} rows={list.slice(0, 5)} />
        )}
      </Panel>

      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Wishlist" action={<Link to="/dashboard/wishlist" className="text-sm font-bold text-indigo-600">Sab dekho</Link>}>
          {wish.length === 0 ? (
            <p className="text-sm text-slate-400">Wishlist khali hai.</p>
          ) : (
            <div className="grid grid-cols-4 gap-3">
              {wish.slice(0, 4).map((p) => (
                <Link key={p.id} to={`/product/${p.id}`} title={p.title} className="aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-50">
                  <img src={p.thumbnail} alt={p.title} className="h-full w-full object-contain p-1" />
                </Link>
              ))}
            </div>
          )}
        </Panel>

        <Panel title="Saved addresses" action={<Link to="/dashboard/addresses" className="text-sm font-bold text-indigo-600">Manage</Link>}>
          {addresses.length === 0 ? (
            <p className="text-sm text-slate-400">Koi address save nahi hai.</p>
          ) : (
            <div className="flex gap-2 text-sm text-slate-700">
              <MapPin size={18} className="mt-0.5 shrink-0 text-indigo-600" />
              <div>
                {addressLines(defaultAddr).map((l, i) => <p key={i} className={i === 0 ? "font-bold text-slate-900" : ""}>{l}</p>)}
                <p className="mt-1 text-xs text-slate-400">{addresses.length} address saved</p>
              </div>
            </div>
          )}
        </Panel>
      </div>

      <Panel title="Account settings">
        <div className="flex flex-wrap gap-2">
          <Link to="/dashboard/profile/edit" className={btnGhost}>Profile edit karo</Link>
          <Link to="/dashboard/profile/change-password" className={btnGhost}>Password badlo</Link>
          <Link to="/dashboard/settings" className={btnGhost}><Cog size={16} /> Settings</Link>
        </div>
      </Panel>
    </div>
  );
}
