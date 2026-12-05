import { NavLink } from "react-router-dom";
import {
  Heart,
  LayoutDashboard,
  LayoutTemplate,
  MapPin,
  Package,
  Settings,
  ShoppingBag,
  Store,
  Tags,
  Ticket,
  User,
  Users,
} from "lucide-react";

export const USER_NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/dashboard/profile", label: "My Profile", icon: User },
  { to: "/dashboard/orders", label: "My Orders", icon: ShoppingBag },
  { to: "/dashboard/wishlist", label: "My Wishlist", icon: Heart },
  { to: "/dashboard/addresses", label: "My Addresses", icon: MapPin },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export const ADMIN_NAV = [
  { to: "/admin", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/admin/products", label: "Products", icon: Package },
  { to: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { to: "/admin/users", label: "Users", icon: Users },
  { to: "/admin/categories", label: "Categories", icon: Tags },
  { to: "/admin/coupons", label: "Coupons", icon: Ticket },
  { to: "/admin/home", label: "Home Page", icon: LayoutTemplate },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export default function DashboardSidebar({ variant = "user", onNavigate }) {
  const nav = variant === "admin" ? ADMIN_NAV : USER_NAV;
  const link = ({ isActive }) =>
    `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
      isActive ? "bg-indigo-600 text-white" : "hover:bg-slate-800 hover:text-white"
    }`;

  return (
    <div className="flex h-full flex-col bg-slate-900 text-slate-300">
      <NavLink to="/" className="flex items-center gap-2 px-5 py-5" onClick={onNavigate}>
        <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">
          <Store size={20} />
        </div>
        <div>
          <p className="text-lg font-black leading-none text-white">
            Shop<span className="text-indigo-400">Mart</span>
          </p>
          <p className="text-[11px] uppercase tracking-widest text-slate-500">{variant === "admin" ? "Admin" : "My Account"}</p>
        </div>
      </NavLink>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate} className={link}>
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-slate-800 p-3">
        <NavLink to={variant === "admin" ? "/dashboard" : "/"} onClick={onNavigate} className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold hover:bg-slate-800 hover:text-white">
          {variant === "admin" ? <User size={18} /> : <Store size={18} />}
          {variant === "admin" ? "Meri account dashboard" : "Shopping par jao"}
        </NavLink>
      </div>
    </div>
  );
}
