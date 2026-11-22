import { NavLink, useLocation } from "react-router-dom";
import { Home, LayoutGrid, Heart, User, LogIn } from "lucide-react";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";

// Sirf mobile par neeche ki tab bar
export default function BottomNav() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const wish = useSelector((s) => s.wishlist.items.length);

  // In pages par apna sticky action bar hota hai
  if (/^\/(cart|checkout|order-success)/.test(pathname)) return null;

  const tabs = [
    { to: "/", label: "Home", Icon: Home, end: true },
    { to: "/categories", label: "Categories", Icon: LayoutGrid },
    { to: "/wishlist", label: "Wishlist", Icon: Heart, count: wish },
    user ? { to: "/profile", label: "Account", Icon: User } : { to: "/login", label: "Login", Icon: LogIn },
  ];

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 grid grid-cols-4 border-t border-slate-200 bg-white pb-1 md:hidden">
      {tabs.map(({ to, label, Icon, end, count }) => (
        <NavLink
          key={label}
          to={to}
          end={end}
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-1 py-2.5 text-xs font-semibold ${isActive ? "text-blue-600" : "text-slate-500"}`
          }
        >
          <Icon size={24} />
          {count > 0 && (
            <span className="absolute right-[28%] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
