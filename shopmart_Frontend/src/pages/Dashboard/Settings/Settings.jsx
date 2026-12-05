import { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, KeyRound, LogOut, MapPin, ShoppingBag, User } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { PageHeader, Panel } from "../../../components/dashboard/DashboardCard";
import { useConfirm } from "../../../components/dashboard/Feedback";
import { logout } from "../../../components/dashboard/authSync";

const Item = ({ to, icon: Icon, title, text }) => (
  <Link to={to} className="flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-slate-50">
    <div className="grid h-10 w-10 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Icon size={18} /></div>
    <div className="min-w-0 flex-1">
      <p className="font-semibold text-slate-900">{title}</p>
      <p className="text-xs text-slate-500">{text}</p>
    </div>
    <ChevronRight size={18} className="text-slate-400" />
  </Link>
);

export default function Settings() {
  const auth = useAuth();
  const confirm = useConfirm();
  const [busy, setBusy] = useState(false);

  const out = async () => {
    const ok = await confirm({ title: "Logout karna hai?", confirmText: "Logout" });
    if (!ok) return;
    setBusy(true);
    await logout(auth);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <PageHeader title="Settings" subtitle={auth.user?.email} />

      <Panel title="Account">
        <div className="divide-y divide-slate-100">
          <Item to="/dashboard/profile/edit" icon={User} title="Profile edit karo" text="Naam, phone aur profile picture" />
          <Item to="/dashboard/profile/change-password" icon={KeyRound} title="Password badlo" text="Account surakshit rakhne ke liye" />
          <Item to="/dashboard/addresses" icon={MapPin} title="Saved addresses" text="Delivery addresses jodo, badlo ya hatao" />
          <Item to="/dashboard/orders" icon={ShoppingBag} title="Mere orders" text="Orders dekho aur track karo" />
        </div>
      </Panel>

      <Panel title="Session">
        <button onClick={out} disabled={busy} className="inline-flex items-center gap-2 rounded-lg border border-rose-300 px-4 py-2 text-sm font-bold text-rose-600 hover:bg-rose-50 disabled:opacity-60">
          <LogOut size={16} /> {busy ? "Logout ho raha hai..." : "Logout"}
        </button>
      </Panel>
    </div>
  );
}
