import { useState } from "react";
import { api } from "../../api";
import { getErrorMessage } from "../../context/AuthContext";

// Password badalna (PATCH /auth/change-password)
export default function Settings() {
  const [f, setF] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (f.newPassword !== f.confirm) return setMsg({ text: "Naya password aur confirm password alag hain", ok: false });
    setBusy(true);
    setMsg({ text: "", ok: true });
    try {
      await api.patch("/auth/change-password", {
        currentPassword: f.currentPassword,
        newPassword: f.newPassword,
      });
      setF({ currentPassword: "", newPassword: "", confirm: "" });
      setMsg({ text: "Password badal gaya", ok: true });
    } catch (err) {
      setMsg({ text: getErrorMessage(err), ok: false });
    } finally {
      setBusy(false);
    }
  };

  const input = "mt-1 h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-blue-500";

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <h1 className="mb-4 text-2xl font-black text-slate-900">Settings</h1>
      <form onSubmit={submit} className="space-y-4 rounded-2xl bg-white p-5">
        <h2 className="text-lg font-bold">Change password</h2>
        <label className="block text-sm font-medium text-slate-700">
          Current password
          <input type="password" className={input} value={f.currentPassword} onChange={set("currentPassword")} required />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          New password
          <input type="password" className={input} value={f.newPassword} onChange={set("newPassword")} required minLength={8} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Confirm new password
          <input type="password" className={input} value={f.confirm} onChange={set("confirm")} required minLength={8} />
        </label>
        <p className="text-xs text-slate-500">Kam se kam 8 characters, letter aur number dono ke saath.</p>
        {msg.text && <p className={`text-sm ${msg.ok ? "text-emerald-600" : "text-red-600"}`}>{msg.text}</p>}
        <button disabled={busy} className="h-11 w-full rounded-xl bg-blue-600 font-semibold text-white disabled:opacity-60">
          {busy ? "Saving..." : "Update password"}
        </button>
      </form>
    </div>
  );
}
