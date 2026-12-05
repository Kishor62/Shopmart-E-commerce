import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Package } from "lucide-react";
import { getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { EmptyState, ErrorNote, PageHeader, btnGhost } from "../../../components/dashboard/DashboardCard";
import DashboardTable, { Badge, ORDER_TONE } from "../../../components/dashboard/DashboardTable";
import {
  ORDER_STATUSES,
  fmtDate,
  inr,
  itemImage,
  itemName,
  orderItems,
  orderNo,
  orderPayment,
  orderTotal,
  paymentTone,
} from "../../../components/dashboard/format";

export default function MyOrders() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState({ items: [], pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await accountApi.myOrders({ page, limit: 10, status: status || undefined }));
    } catch (e) {
      setData({ items: [], pages: 1 });
      setError(getErrorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => setPage(1), [status]);

  const columns = [
    { key: "no", label: "Order ID", render: (o) => <span className="font-bold text-slate-900">{orderNo(o)}</span> },
    { key: "d", label: "Date", render: (o) => fmtDate(o.createdAt) },
    {
      key: "p",
      label: "Products",
      render: (o) => {
        const items = orderItems(o);
        return (
          <div className="flex items-center gap-2">
            <div className="flex -space-x-2 pr-2">
              {items.slice(0, 3).map((i, idx) => (
                <img key={idx} src={itemImage(i)} alt="" className="h-9 w-9 rounded-full border-2 border-white bg-slate-100 object-cover" />
              ))}
            </div>
            <span className="line-clamp-1 max-w-[10rem] text-xs text-slate-600">
              {items[0] ? itemName(items[0]) : "—"}
              {items.length > 1 ? ` +${items.length - 1} aur` : ""}
            </span>
          </div>
        );
      },
    },
    { key: "t", label: "Total", render: (o) => <b>{inr(orderTotal(o))}</b> },
    { key: "pay", label: "Payment", render: (o) => { const p = orderPayment(o).status; return <Badge tone={paymentTone(p)}>{p}</Badge>; } },
    { key: "s", label: "Status", render: (o) => <Badge tone={ORDER_TONE[o.status]}>{o.status}</Badge> },
    {
      key: "a",
      label: "",
      className: "text-right",
      render: (o) => {
        const id = o.id ?? o._id;
        return (
          <div className="flex justify-end gap-3 text-sm font-bold">
            <Link to={`/dashboard/orders/${id}`} className="text-indigo-600">View</Link>
            <Link to={`/dashboard/orders/${id}#track`} className="text-slate-600">Track</Link>
          </div>
        );
      },
    },
  ];

  return (
    <div>
      <PageHeader title="My Orders" subtitle="Aapke saare orders" />

      <div className="mb-3 flex flex-wrap gap-2">
        {["", ...ORDER_STATUSES].map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatus(s)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${status === s ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"}`}
          >
            {s || "All"}
          </button>
        ))}
      </div>

      <ErrorNote>{error}</ErrorNote>

      <div className="rounded-2xl border border-slate-200 bg-white">
        {!loading && data.items.length === 0 && !error ? (
          <EmptyState icon={Package} title="Koi order nahi mila" text={status ? "Is status ka koi order nahi hai." : "Aapne abhi tak kuch order nahi kiya."} action={<Link to="/products" className={btnGhost}>Products dekho</Link>} />
        ) : (
          <DashboardTable columns={columns} rows={data.items} loading={loading} />
        )}

        {data.pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <span>Page {page} of {data.pages}</span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronLeft size={16} /></button>
              <button disabled={page >= data.pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40"><ChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
