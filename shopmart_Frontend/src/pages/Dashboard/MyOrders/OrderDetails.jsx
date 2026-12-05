import { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { ErrorNote, Loader, btnGhost } from "../../../components/dashboard/DashboardCard";
import OrderView from "../../../components/dashboard/OrderView";
import { useConfirm, useToast } from "../../../components/dashboard/Feedback";

// Apna order. Backend ka GET /orders/:id sirf order ke malik ya admin ko order de, ye backend par check karna.
export default function OrderDetails() {
  const { id } = useParams();
  const { hash } = useLocation();
  const toast = useToast();
  const confirm = useConfirm();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError("");
    return accountApi.order(id).then(setOrder).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  // "Track" button se aane par timeline tak scroll
  useEffect(() => {
    if (order && hash === "#track") document.getElementById("track")?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [order, hash]);

  const cancel = async () => {
    const ok = await confirm({ title: "Order cancel karna hai?", message: "Cancel karne ke baad ye wapas nahi hoga.", confirmText: "Haan, cancel karo", danger: true });
    if (!ok) return;
    setBusy(true);
    try {
      await accountApi.cancelOrder(id);
      toast("Order cancel ho gaya");
      await load();
    } catch (e) {
      toast(getErrorMessage(e), "error");
    } finally {
      setBusy(false);
    }
  };

  const canCancel = order && ["pending", "confirmed"].includes(order.status);

  return (
    <div>
      <Link to="/dashboard/orders" className="mb-4 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
        <ArrowLeft size={16} /> Saare orders
      </Link>
      <ErrorNote>{error}</ErrorNote>
      {!order && !error && <Loader />}
      {order && (
        <OrderView
          order={order}
          actions={
            canCancel ? (
              <button onClick={cancel} disabled={busy} className={`${btnGhost} border-rose-300 text-rose-600 hover:bg-rose-50`}>
                {busy ? "Cancel ho raha hai..." : "Order cancel karo"}
              </button>
            ) : null
          }
        />
      )}
    </div>
  );
}
