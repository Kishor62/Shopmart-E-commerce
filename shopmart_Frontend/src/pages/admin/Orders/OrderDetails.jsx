import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Mail, UserRound } from "lucide-react";
import { adminApi } from "../../../services/adminService";
import { accountApi } from "../../../services/accountService";
import { getErrorMessage } from "../../../context/AuthContext";
import { ErrorNote, Loader, Panel } from "../../../components/dashboard/DashboardCard";
import OrderView from "../../../components/dashboard/OrderView";
import { useToast } from "../../../components/dashboard/Feedback";
import { ORDER_STATUSES, orderCustomer } from "../../../components/dashboard/format";

export default function OrderDetails() {
  const { id } = useParams();
  const toast = useToast();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = useCallback(() => accountApi.order(id).then(setOrder).catch((e) => setError(getErrorMessage(e))), [id]);

  useEffect(() => {
    load();
  }, [load]);

  const setStatus = async (e) => {
    const next = e.target.value;
    setSaving(true);
    try {
      await adminApi.orders.setStatus(id, next);
      toast(`Status "${next}" kar diya`);
      await load();
    } catch (err) {
      toast(getErrorMessage(err), "error");
    } finally {
      setSaving(false);
    }
  };

  const customerEmail = order?.user?.email ?? order?.customer?.email ?? order?.email;

  return (
    <div>
      <Link to="/admin/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
        <ArrowLeft size={16} /> Saare orders
      </Link>
      <ErrorNote>{error}</ErrorNote>
      {!order && !error && <Loader />}
      {order && (
        <div className="space-y-4">
          <OrderView
            order={order}
            actions={
              <label className="flex items-center gap-2 text-sm font-semibold">
                Status badlo
                <select value={order.status} onChange={setStatus} disabled={saving} className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold capitalize outline-none focus:border-indigo-600">
                  {ORDER_STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </label>
            }
          />
          <Panel title="Customer">
            <div className="flex flex-wrap gap-6 text-sm text-slate-700">
              <span className="flex items-center gap-2"><UserRound size={16} className="text-indigo-600" /> {orderCustomer(order)}</span>
              {customerEmail && <span className="flex items-center gap-2"><Mail size={16} className="text-indigo-600" /> {customerEmail}</span>}
              {order.user?.id && <Link to={`/admin/users/${order.user.id}`} className="font-bold text-indigo-600">Profile dekho</Link>}
            </div>
          </Panel>
        </div>
      )}
    </div>
  );
}
