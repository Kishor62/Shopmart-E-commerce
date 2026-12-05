import { Link } from "react-router-dom";
import { adminApi } from "../../../services/adminService";
import ResourcePage from "../../../components/dashboard/ResourcePage";
import { Badge } from "../../../components/dashboard/DashboardTable";
import Avatar from "../../../components/dashboard/Avatar";
import { fmtDate, rowId } from "../../../components/dashboard/format";

export default function UserList() {
  const columns = [
    {
      key: "name",
      label: "User",
      render: (u) => (
        <div className="flex items-center gap-3">
          <Avatar user={u} size={36} />
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{u.name || "—"}</p>
            <p className="truncate text-xs text-slate-400">{u.email}</p>
          </div>
        </div>
      ),
    },
    { key: "phone", label: "Phone", render: (u) => u.phone || "—" },
    { key: "role", label: "Role", render: (u) => <Badge tone={u.role === "admin" ? "indigo" : "slate"}>{u.role || "user"}</Badge> },
    { key: "orders", label: "Orders", render: (u) => u.ordersCount ?? 0 },
    { key: "createdAt", label: "Joined", render: (u) => fmtDate(u.createdAt) },
    { key: "v", label: "", render: (u) => <Link to={`/admin/users/${rowId(u)}`} className="text-sm font-bold text-indigo-600">Manage</Link> },
  ];

  return <ResourcePage title="Users" singular="User" readOnly list={adminApi.users.list} columns={columns} searchPlaceholder="Name ya email..." />;
}
