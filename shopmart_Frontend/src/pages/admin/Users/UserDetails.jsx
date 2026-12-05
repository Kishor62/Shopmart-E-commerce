import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Trash2 } from "lucide-react";
import { adminApi } from "../../../services/adminService";
import { getErrorMessage, useAuth } from "../../../context/AuthContext";
import { ErrorNote, Loader, Panel, btnGhost } from "../../../components/dashboard/DashboardCard";
import DashboardTable, { Badge, ORDER_TONE } from "../../../components/dashboard/DashboardTable";
import Avatar from "../../../components/dashboard/Avatar";
import { useConfirm, useToast } from "../../../components/dashboard/Feedback";
import { addressLines, fmtDate, inr, orderNo, orderTotal } from "../../../components/dashboard/format";

export default function UserDetails() {
  const { id } = useParams();
  const { user: me } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const confirm = useConfirm();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => adminApi.users.get(id).then(setData).catch((e) => setError(getErrorMessage(e))), [id]);

  useEffect(() => {
    load();
  }, [load]);

  const isSelf = !!me && String(me.id ?? me._id) === String(id);

  const setRole = async (role) => {
    const ok = await confirm({ title: `Role "${role}" karna hai?`, message: role === "admin" ? "Ye user poora admin panel chala payega." : "Is user ka admin access hat jayega.", confirmText: "Haan" });
    if (!ok) return;
    setBusy(true);
    try {
      await adminApi.users.setRole(id, role);
      toast("Role badal gaya");
      await load();
    } catch (e) {
      toast(getErrorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    const ok = await confirm({ title: "User delete karna hai?", message: "Is user ka account hamesha ke liye hat jayega.", danger: true });
    if (!ok) return;
    setBusy(true);
    try {
      await adminApi.users.remove(id);
      toast("User delete ho gaya");
      navigate("/admin/users");
    } catch (e) {
      toast(getErrorMessage(e), "error");
      setBusy(false);
    }
  };

  const u = data?.user;
  const columns = [
    { key: "no", label: "Order", render: (o) => <Link to={`/admin/orders/${o.id}`} className="font-bold text-indigo-600">{orderNo(o)}</Link> },
    { key: "d", label: "Date", render: (o) => fmtDate(o.createdAt) },
    { key: "t", label: "Total", render: (o) => <b>{inr(orderTotal(o))}</b> },
    { key: "s", label: "Status", render: (o) => <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge> },
  ];

  return (
    <div className="mx-auto max-w-4xl">
      <Link to="/admin/users" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
        <ArrowLeft size={16} /> Saare users
      </Link>
      <ErrorNote>{error}</ErrorNote>
      {!data && !error && <Loader />}

      {u && (
        <div className="space-y-4">
          <Panel>
            <div className="flex flex-wrap items-center gap-4">
              <Avatar user={u} size={72} />
              <div className="min-w-0 flex-1">
                <h1 className="text-2xl font-black text-slate-900">{u.name}</h1>
                <p className="text-sm text-slate-500">{u.email}{u.phone ? ` · ${u.phone}` : ""}</p>
                <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                  <Badge tone={u.role === "admin" ? "indigo" : "slate"}>{u.role || "user"}</Badge> Joined {fmtDate(u.createdAt)}
                </p>
              </div>
              {!isSelf && (
                <div className="flex flex-wrap gap-2">
                  {u.role === "admin" ? (
                    <button disabled={busy} onClick={() => setRole("user")} className={btnGhost}>Admin access hatao</button>
                  ) : (
                    <button disabled={busy} onClick={() => setRole("admin")} className={btnGhost}>Admin banao</button>
                  )}
                  <button disabled={busy} onClick={remove} className={`${btnGhost} border-rose-300 text-rose-600 hover:bg-rose-50`}>
                    <Trash2 size={16} /> Delete
                  </button>
                </div>
              )}
              {isSelf && <p className="text-xs text-slate-400">Ye aapka apna account hai.</p>}
            </div>
          </Panel>

          <Panel title="Saved addresses">
            {(u.addresses || []).length === 0 ? (
              <p className="text-sm text-slate-400">Koi address save nahi.</p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {u.addresses.map((a, i) => (
                  <div key={a.id ?? a._id ?? i} className="rounded-xl border border-slate-200 p-3 text-sm text-slate-700">
                    {addressLines(a).map((l, j) => <p key={j} className={j === 0 ? "font-bold text-slate-900" : ""}>{l}</p>)}
                  </div>
                ))}
              </div>
            )}
          </Panel>

          <Panel title="Recent orders" flush>
            <DashboardTable columns={columns} rows={data.orders || []} emptyText="Is user ne abhi tak order nahi kiya" />
          </Panel>
        </div>
      )}
    </div>
  );
}
