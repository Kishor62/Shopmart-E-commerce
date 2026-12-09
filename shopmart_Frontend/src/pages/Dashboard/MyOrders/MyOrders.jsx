import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Package } from "lucide-react";
import { getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { EmptyState, ErrorNote, PageHeader, btnGhost } from "../../../components/dashboard/DashboardCard";
import OrderCard from "../../../components/orders/OrderCard";
import { Skeleton } from "../../../components/Skeleton";
import { ORDER_STATUSES } from "../../../components/dashboard/format";

export default function MyOrders() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [all, setAll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const PER = 10;

  // Saare orders ek baar laate hain, filter aur page frontend par (backend status filter na bhi kare to sahi chalta hai)
  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setAll((await accountApi.myOrders({ page: 1, limit: 100 })).items);
    } catch (e) {
      setAll([]);
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => setPage(1), [status]);

  const counts = useMemo(() => {
    const c = { "": all.length };
    ORDER_STATUSES.forEach((s) => (c[s] = all.filter((o) => o.status === s).length));
    return c;
  }, [all]);

  const filtered = status ? all.filter((o) => o.status === status) : all;
  const pages = Math.max(1, Math.ceil(filtered.length / PER));
  const data = { items: filtered.slice((page - 1) * PER, page * PER), pages };

  return (
    <div>
      <PageHeader title="My Orders" subtitle="Aapke saare orders" />

      <div className="-mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
        {["", ...ORDER_STATUSES].map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatus(s)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold capitalize ${status === s ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            {s || "All"} <span className={status === s ? "text-indigo-200" : "text-slate-400"}>{counts[s]}</span>
          </button>
        ))}
      </div>

      <ErrorNote>{error}</ErrorNote>

      {!loading && data.items.length === 0 && !error ? (
        <div className="rounded-2xl border border-slate-200 bg-white">
          <EmptyState icon={Package} title="Koi order nahi mila" text={status ? "Is status ka koi order nahi hai." : "Aapne abhi tak kuch order nahi kiya."} action={<Link to="/products" className={btnGhost}>Products dekho</Link>} />
        </div>
      ) : loading ? (
        <div className="space-y-3">{[...Array(3)].map((_, i) => <Skeleton key={i} className="h-36" />)}</div>
      ) : (
        <div className="space-y-3">
          {data.items.map((o) => <OrderCard key={o.id ?? o._id} order={o} />)}
        </div>
      )}

      {data.pages > 1 && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">
          <span>Page {page} of {data.pages}</span>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft size={16} /></button>
            <button disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight size={16} /></button>
          </div>
        </div>
      )}
    </div>
  );
}
