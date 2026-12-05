import { useState } from "react";
import { adminApi } from "../../services/adminService";
import { getErrorMessage } from "../../context/AuthContext";
import ResourcePage from "../../components/admin/ResourcePage";
import { Badge, ORDER_TONE } from "../../components/admin/DataTable";
import { fmtDate, inr, ORDER_STATUSES, orderCustomer, orderNo, orderTotal, rowId } from "../../components/admin/format";

export default function Orders() {
  const [status, setStatus] = useState("");
  const [err, setErr] = useState("");

  const change = async (order, next, reload) => {
    setErr("");
    try {
      await adminApi.orders.setStatus(rowId(order), next);
      reload();
    } catch (e) {
      setErr(getErrorMessage(e));
    }
  };

  const columns = [
    { key: "no", label: "Order", render: (o) => <span className="font-bold text-slate-900">{orderNo(o)}</span> },
    { key: "c", label: "Customer", render: orderCustomer },
    { key: "d", label: "Date", render: (o) => fmtDate(o.createdAt) },
    { key: "i", label: "Items", render: (o) => o.items?.length ?? o.orderItems?.length ?? "—" },
    { key: "t", label: "Total", render: (o) => <b>{inr(orderTotal(o))}</b> },
    { key: "p", label: "Payment", render: (o) => <span className="capitalize">{o.paymentMethod || o.payment?.method || "—"}</span> },
    {
      key: "s",
      label: "Status",
      render: (o, ctx) => (
        <select
          value={o.status}
          onChange={(e) => change(o, e.target.value, ctx.reload)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-bold capitalize outline-none focus:border-indigo-600"
        >
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      ),
    },
  ];

  return (
    <>
      {err && <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">{err}</p>}
      <ResourcePage
        title="Orders"
        singular="Order"
        readOnly
        list={adminApi.orders.list}
        columns={columns}
        extraParams={{ status: status || undefined }}
        searchPlaceholder="Order id ya customer..."
        toolbar={
          <div className="flex flex-wrap gap-2">
            {["", ...ORDER_STATUSES].map((s) => (
              <button
                key={s || "all"}
                onClick={() => setStatus(s)}
                className={`rounded-full px-3 py-1.5 text-xs font-bold capitalize ${
                  status === s ? "bg-indigo-600 text-white" : "bg-white text-slate-600 ring-1 ring-slate-200"
                }`}
              >
                {s || "All"}
              </button>
            ))}
          </div>
        }
      />
      <p className="mt-3 hidden text-xs text-slate-400">
        <Badge tone={ORDER_TONE.pending}>pending</Badge>
      </p>
    </>
  );
}
