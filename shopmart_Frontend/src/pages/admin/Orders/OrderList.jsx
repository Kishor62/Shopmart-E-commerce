import { useState } from "react";
import { Link } from "react-router-dom";
import { adminApi } from "../../../services/adminService";
import { getErrorMessage } from "../../../context/AuthContext";
import ResourcePage from "../../../components/dashboard/ResourcePage";
import { Badge } from "../../../components/dashboard/DashboardTable";
import { useToast } from "../../../components/dashboard/Feedback";
import { ORDER_STATUSES, fmtDate, inr, orderCustomer, orderNo, orderPayment, orderTotal, paymentTone, rowId } from "../../../components/dashboard/format";

export default function OrderList() {
  const toast = useToast();
  const [status, setStatus] = useState("");

  const change = async (order, next, reload) => {
    try {
      await adminApi.orders.setStatus(rowId(order), next); // PATCH /orders/:id/status (admin only)
      toast(`Status "${next}" kar diya`);
      reload();
    } catch (e) {
      toast(getErrorMessage(e), "error");
    }
  };

  const columns = [
    { key: "no", label: "Order", render: (o) => <Link to={`/admin/orders/${rowId(o)}`} className="font-bold text-indigo-600">{orderNo(o)}</Link> },
    { key: "c", label: "Customer", render: orderCustomer },
    { key: "d", label: "Date", render: (o) => fmtDate(o.createdAt) },
    { key: "t", label: "Total", render: (o) => <b>{inr(orderTotal(o))}</b> },
    { key: "p", label: "Payment", render: (o) => { const p = orderPayment(o).status; return <Badge tone={paymentTone(p)}>{p}</Badge>; } },
    {
      key: "s",
      label: "Status",
      render: (o, ctx) => (
        <select
          value={o.status}
          onChange={(e) => change(o, e.target.value, ctx.reload)}
          aria-label="Order status"
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold capitalize outline-none focus:border-indigo-600"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      ),
    },
    { key: "v", label: "", render: (o) => <Link to={`/admin/orders/${rowId(o)}`} className="text-sm font-bold text-slate-600">Details</Link> },
  ];

  return (
    <ResourcePage
      title="Orders"
      singular="Order"
      readOnly
      searchable={false}
      list={adminApi.orders.list}
      columns={columns}
      extraParams={{ status: status || undefined }}
      toolbar={
        <div className="flex flex-wrap gap-2">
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
      }
    />
  );
}
