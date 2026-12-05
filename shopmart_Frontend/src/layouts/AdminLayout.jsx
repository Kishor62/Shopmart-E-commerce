import { useState } from "react";
import { Link, Outlet } from "react-router-dom";
import { ExternalLink, Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import Sidebar from "../components/admin/Sidebar";

// Sirf admin role wale user ko andar aane do. Baaki ko login ya message dikhao.
export default function AdminLayout() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  if (!user) {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center">
        <div>
          <p className="mb-4 text-lg font-semibold text-slate-800">Admin panel ke liye login karo.</p>
          <Link to="/login" state={{ from: { pathname: "/admin" } }} className="rounded-lg bg-indigo-600 px-6 py-2.5 font-bold text-white">
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center">
        <div>
          <p className="mb-4 text-lg font-semibold text-red-600">Admin access only.</p>
          <Link to="/" className="rounded-lg bg-indigo-600 px-6 py-2.5 font-bold text-white">
            Home par jao
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 lg:flex">
      {/* Desktop sidebar */}
      <aside className="hidden w-64 shrink-0 lg:block">
        <div className="fixed inset-y-0 w-64">
          <Sidebar />
        </div>
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-64">
            <Sidebar onNavigate={() => setOpen(false)} />
          </div>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <button onClick={() => setOpen((o) => !o)} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-slate-100 lg:hidden">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
          <p className="hidden text-sm text-slate-500 lg:block">
            Namaste, <b className="text-slate-800">{user.name || "Admin"}</b>
          </p>
          <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
            Store dekho <ExternalLink size={15} />
          </Link>
        </header>

        <main className="mx-auto max-w-6xl p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
