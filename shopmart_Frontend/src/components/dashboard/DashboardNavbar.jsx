import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronLeft, ExternalLink, LogOut, Menu, ShieldCheck, User, X } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import Avatar from "./Avatar";
import { logout } from "./authSync";
import { ADMIN_NAV, USER_NAV } from "./DashboardSidebar";

export default function DashboardNavbar({ variant, menuOpen, onMenu }) {
  const auth = useAuth();
  const user = auth.user;
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Dropdown ke bahar click par band
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);
  useEffect(() => setOpen(false), [pathname]);

  // Page ka title: sabse lamba matching sidebar link
  const nav = variant === "admin" ? ADMIN_NAV : USER_NAV;
  const title = [...nav].sort((a, b) => b.to.length - a.to.length).find((n) => pathname === n.to || pathname.startsWith(`${n.to}/`))?.label || "Dashboard";

  return (
    <header className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
      <div className="flex items-center gap-2">
        {variant === "admin" ? (
          <button onClick={onMenu} aria-label="Menu" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-slate-100 lg:hidden">
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        ) : (
          // User dashboard: mobile par 3-line menu nahi, sirf wapas jaane ka button
          <button onClick={() => (pathname === "/dashboard" ? navigate("/") : navigate(-1))} aria-label="Wapas" className="grid h-10 w-10 place-items-center rounded-lg hover:bg-slate-100 lg:hidden">
            <ChevronLeft size={24} />
          </button>
        )}
        <p className="text-base font-bold text-slate-800">{title}</p>
      </div>

      <div className="flex items-center gap-3">
        <Link to="/" className="hidden items-center gap-1.5 text-sm font-bold text-indigo-600 sm:inline-flex">
          Store dekho <ExternalLink size={15} />
        </Link>

        <div className="relative" ref={ref}>
          <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-2 rounded-full py-1 pl-1 pr-2 hover:bg-slate-100">
            <Avatar user={user} size={34} />
            <span className="hidden max-w-[8rem] truncate text-sm font-semibold text-slate-800 sm:block">{user?.name || "Account"}</span>
            <ChevronDown size={16} className="text-slate-500" />
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
              <div className="border-b border-slate-100 px-4 py-2">
                <p className="truncate text-sm font-bold text-slate-900">{user?.name}</p>
                <p className="truncate text-xs text-slate-500">{user?.email}</p>
              </div>
              <Link to="/dashboard/profile" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50">
                <User size={16} /> My Profile
              </Link>
              {user?.role === "admin" && (
                <Link to="/admin" className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-slate-50">
                  <ShieldCheck size={16} /> Admin panel
                </Link>
              )}
              <button onClick={() => logout(auth)} className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50">
                <LogOut size={16} /> Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
