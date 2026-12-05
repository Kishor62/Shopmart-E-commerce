import { Link, useSearchParams } from "react-router-dom";
import { CheckCircle2, ShieldCheck, Store, User } from "lucide-react";

// ?role=admin ya ?role=user (URL mein rehta hai, isliye Login aur Signup ke beech jaane par bhi bana rehta hai)
export function useAuthRole() {
  const [params, setParams] = useSearchParams();
  const role = params.get("role") === "admin" ? "admin" : "user";
  const setRole = (r) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        next.set("role", r);
        return next;
      },
      { replace: true }
    );
  return [role, setRole];
}

const TABS = [
  { key: "user", label: "User", icon: User },
  { key: "admin", label: "Admin", icon: ShieldCheck },
];

const POINTS = {
  user: ["Orders track karo aur wishlist banao", "Addresses save karo, checkout tez karo", "Apni profile aur password khud sambhalo"],
  admin: ["Products, orders aur stock manage karo", "Users aur categories sambhalo", "Sales aur monthly revenue ke charts dekho"],
};

export default function AuthShell({ role, onRole, title, subtitle, children, footer }) {
  const isAdmin = role === "admin";

  return (
    <div className="min-h-screen bg-slate-50 lg:grid lg:grid-cols-2">
      {/* Left: branding (sirf bade screen par) */}
      <div className={`relative hidden overflow-hidden p-12 text-white lg:flex lg:flex-col lg:justify-between ${isAdmin ? "bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900" : "bg-gradient-to-br from-indigo-600 via-indigo-600 to-blue-600"}`}>
        <Link to="/" className="flex items-center gap-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/15">
            <Store size={22} />
          </div>
          <span className="text-2xl font-black">
            Shop<span className="text-indigo-200">Mart</span>
          </span>
        </Link>

        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-widest text-indigo-200">{isAdmin ? "Admin panel" : "Customer account"}</p>
          <h2 className="max-w-md text-4xl font-black leading-tight">{isAdmin ? "Apna store ek jagah se chalao." : "Shopping ka naya aasan tareeka."}</h2>
          <ul className="mt-8 space-y-3">
            {POINTS[role].map((p) => (
              <li key={p} className="flex items-center gap-3 text-indigo-100">
                <CheckCircle2 size={20} className="shrink-0 text-emerald-300" /> {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="text-sm text-indigo-200/80">Free delivery above ₹499</p>
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-white/10" />
        <div className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-white/5" />
      </div>

      {/* Right: form */}
      <div className="flex min-h-screen items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-6 flex items-center justify-center gap-2 lg:hidden">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-indigo-600 text-white">
              <Store size={20} />
            </div>
            <span className="text-xl font-black text-slate-900">
              Shop<span className="text-indigo-600">Mart</span>
            </span>
          </Link>

          {/* User / Admin chuno */}
          <div role="tablist" aria-label="Account type" className="mb-6 grid grid-cols-2 gap-1 rounded-xl bg-slate-200/70 p-1">
            {TABS.map(({ key, label, icon: Icon }) => {
              const active = role === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onRole(key)}
                  className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-bold transition ${active ? "bg-white text-indigo-700 shadow" : "text-slate-500 hover:text-slate-800"}`}
                >
                  <Icon size={17} /> {label}
                </button>
              );
            })}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h1 className="text-2xl font-black text-slate-900">{title}</h1>
            <p className="mb-6 mt-1 text-sm text-slate-500">{subtitle}</p>
            {children}
          </div>

          <div className="mt-5 text-center text-sm text-slate-600">{footer}</div>
        </div>
      </div>
    </div>
  );
}

export const fieldCls = "mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-600 focus:ring-2 focus:ring-indigo-100";
export const submitCls = "flex h-11 w-full items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60";
