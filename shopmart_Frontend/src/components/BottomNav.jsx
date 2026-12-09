import { NavLink, useLocation } from "react-router-dom";
import { Home, LayoutGrid, Heart, User, LogIn, ShoppingBag } from "lucide-react";
import { useSelector } from "react-redux";
import { useAuth } from "../context/AuthContext";

const HIDE_ON = /^\/(cart|checkout|order-success|login|register|forgot-password|unauthorized|dashboard|admin)(\/|$)/i;

// Sirf mobile par neeche ki tab bar
export default function BottomNav() {
  const { user } = useAuth();
  const { pathname } = useLocation();
  const wish = useSelector((s) => s.wishlist.items.length);

  // In pages par BottomNav NAHI dikhega. Aur page chhupana ho to list mein naam jodo (| se alag karke).
  // Jaise product detail par chhupane ke liye: ...|product
  if (HIDE_ON.test(pathname)) return null;

  const tabs = [
    { to: "/", label: "Home", Icon: Home, end: true },
    { to: "/categories", label: "Categories", Icon: LayoutGrid },
    // My Orders sirf login hone par (order dekhne ke liye login zaroori hai)
    ...(user ? [{ to: "/dashboard/orders", label: "My Orders", Icon: ShoppingBag }] : []),
    { to: "/wishlist", label: "Wishlist", Icon: Heart, count: wish },
    user
      ? { to: "/dashboard/profile", label: "Account", Icon: User }
      : { to: "/login", label: "Login", Icon: LogIn },
  ];

  return (
    <nav className={`fixed inset-x-0 bottom-0 z-50 grid border-t border-slate-200 bg-white pb-1 md:hidden ${tabs.length === 5 ? "grid-cols-5" : "grid-cols-4"}`}>
      {tabs.map(({ to, label, Icon, end, count }) => (
        <NavLink
          key={label}
          to={to}
          end={end}
          className={({ isActive }) =>
            `relative flex flex-col items-center gap-1 py-2.5 text-[11px] font-semibold ${isActive ? "text-blue-600" : "text-slate-500"}`
          }
        >
          <Icon size={24} />
          {count > 0 && (
            <span className="absolute right-[22%] top-1 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
              {count}
            </span>
          )}
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
