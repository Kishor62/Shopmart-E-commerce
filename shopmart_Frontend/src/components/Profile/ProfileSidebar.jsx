import { UserRound, Package, Settings, LogOut } from "lucide-react";
import { Link } from "react-router-dom";

export default function ProfileSidebar({ user, isAdmin, onLogout }) {
  return (
    <aside className="h-fit rounded-2xl border bg-white p-5 shadow-sm">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-orange-100 text-xl font-bold text-orange-600">
          {user?.name?.charAt(0)?.toUpperCase() || "U"}
        </div>

        <div className="min-w-0">
          <h2 className="truncate font-semibold text-gray-800">
            {user?.name || "My Account"}
          </h2>
          <p className="truncate text-sm text-gray-500">{user?.email}</p>
        </div>
      </div>

      <nav className="space-y-2">
        <Link
          to="/profile"
          className="flex items-center gap-3 rounded-xl bg-orange-50 px-4 py-3 font-medium text-orange-600"
        >
          <UserRound size={19} />
          My Profile
        </Link>

        <Link
          to="/order-history"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-100"
        >
          <Package size={19} />
          My Orders
        </Link>

        <Link
          to="/settings"
          className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-100"
        >
          <Settings size={19} />
          Settings
        </Link>

        {isAdmin && (
          <Link
            to="/admin/home"
            className="flex items-center gap-3 rounded-xl px-4 py-3 text-gray-600 transition hover:bg-gray-100"
          >
            <Settings size={19} />
            Admin Dashboard
          </Link>
        )}

        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-red-600 transition hover:bg-red-50"
        >
          <LogOut size={19} />
          Logout
        </button>
      </nav>
    </aside>
  );
}
