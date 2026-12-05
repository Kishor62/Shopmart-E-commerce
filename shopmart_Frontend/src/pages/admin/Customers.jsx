import { adminApi } from "../../services/adminService";
import ResourcePage from "../../components/admin/ResourcePage";
import { Badge } from "../../components/admin/DataTable";
import { fmtDate } from "../../components/admin/format";

export default function Customers() {
  const columns = [
    {
      key: "name",
      label: "Customer",
      render: (u) => (
        <div className="flex items-center gap-3">
          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-indigo-100 text-sm font-black text-indigo-700">
            {(u.name || u.email || "?").charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{u.name || "—"}</p>
            <p className="truncate text-xs text-slate-400">{u.email}</p>
          </div>
        </div>
      ),
    },
    { key: "phone", label: "Phone", render: (u) => u.phone || u.mobile || "—" },
    { key: "role", label: "Role", render: (u) => <Badge tone={u.role === "admin" ? "indigo" : "slate"}>{u.role || "user"}</Badge> },
    { key: "orders", label: "Orders", render: (u) => u.ordersCount ?? u.orderCount ?? "—" },
    { key: "createdAt", label: "Joined", render: (u) => fmtDate(u.createdAt) },
  ];

  return (
    <ResourcePage
      title="Customers"
      singular="Customer"
      readOnly
      list={adminApi.customers.list}
      columns={columns}
      searchPlaceholder="Name ya email..."
    />
  );
}
