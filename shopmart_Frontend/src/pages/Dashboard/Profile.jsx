import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, MapPin, Package, Settings, Trash2 } from "lucide-react";
import { api } from "../../api";
import { useAuth, getErrorMessage } from "../../context/AuthContext";

export default function Profile() {
  const { user, logout, isAdmin, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name || "");
  const [phone, setPhone] = useState(user.phone || "");
  const [addresses, setAddresses] = useState(user.addresses || []);
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [saving, setSaving] = useState(false);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: "", ok: true });
    try {
      const body = { name: name.trim() };
      if (phone.trim()) body.phone = phone.trim();
      await api.patch("/auth/me", body);
      await refreshUser();
      setMsg({ text: "Profile save ho gayi", ok: true });
    } catch (err) {
      setMsg({ text: getErrorMessage(err), ok: false });
    } finally {
      setSaving(false);
    }
  };

  const removeAddress = async (id) => {
    try {
      const res = await api.delete(`/auth/addresses/${id}`);
      setAddresses(res.data.addresses);
    } catch (err) {
      setMsg({ text: getErrorMessage(err), ok: false });
    }
  };

  const input = "h-11 w-full rounded-lg border border-slate-300 bg-white px-3 outline-none focus:border-blue-500";

  return (
    <div className="mx-auto max-w-3xl space-y-4 px-4 py-6">
      <div className="flex items-center gap-4 rounded-2xl bg-white p-5">
        <span className="grid h-16 w-16 place-items-center rounded-full bg-blue-600 text-2xl font-black text-white">
          {(user.name || "U")[0].toUpperCase()}
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold text-slate-900">{user.name}</h1>
          <p className="truncate text-sm text-slate-500">{user.email}</p>
          {isAdmin && <span className="mt-1 inline-block rounded bg-violet-100 px-2 py-0.5 text-xs font-bold text-violet-700">ADMIN</span>}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Link to="/order-history" className="flex items-center gap-2 rounded-2xl bg-white p-4 font-semibold text-slate-800">
          <Package className="text-blue-600" /> My Orders
        </Link>
        <Link to="/settings" className="flex items-center gap-2 rounded-2xl bg-white p-4 font-semibold text-slate-800">
          <Settings className="text-blue-600" /> Settings
        </Link>
        {isAdmin && (
          <Link to="/admin/home" className="col-span-2 flex items-center gap-2 rounded-2xl bg-violet-50 p-4 font-semibold text-violet-800 sm:col-span-1">
            Admin: Home banners
          </Link>
        )}
      </div>

      <form onSubmit={save} className="space-y-3 rounded-2xl bg-white p-5">
        <h2 className="text-lg font-bold">Personal details</h2>
        <label className="block text-sm font-medium text-slate-700">
          Name
          <input className={`${input} mt-1`} value={name} onChange={(e) => setName(e.target.value)} required minLength={2} />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Email
          <input className={`${input} mt-1 bg-slate-50 text-slate-500`} value={user.email} disabled />
        </label>
        <label className="block text-sm font-medium text-slate-700">
          Phone
          <input
            className={`${input} mt-1`}
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
            placeholder="10 digit mobile number"
          />
        </label>
        {msg.text && <p className={`text-sm ${msg.ok ? "text-emerald-600" : "text-red-600"}`}>{msg.text}</p>}
        <button disabled={saving} className="h-11 rounded-xl bg-blue-600 px-8 font-semibold text-white disabled:opacity-60">
          {saving ? "Saving..." : "Save changes"}
        </button>
      </form>

      <section className="rounded-2xl bg-white p-5">
        <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
          <MapPin size={20} className="text-blue-600" /> Saved addresses
        </h2>
        {addresses.length === 0 ? (
          <p className="text-sm text-slate-500">Abhi koi address nahi. Checkout ke waqt address add kar sakte ho.</p>
        ) : (
          <div className="space-y-3">
            {addresses.map((a) => (
              <div key={a._id} className="flex items-start gap-3 rounded-xl border border-slate-200 p-3 text-[15px]">
                <div className="flex-1">
                  <p className="font-semibold text-slate-900">{a.fullName}</p>
                  <p className="text-slate-600">
                    {a.line1}
                    {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} - {a.pincode}
                  </p>
                  <p className="text-slate-600">Phone: {a.phone}</p>
                </div>
                <button onClick={() => removeAddress(a._id)} aria-label="Delete address" className="p-1 text-slate-400 hover:text-red-600">
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <button
        onClick={async () => {
          await logout();
          navigate("/");
        }}
        className="flex w-full items-center justify-center gap-2 rounded-2xl bg-white p-4 font-semibold text-rose-600"
      >
        <LogOut size={20} /> Logout
      </button>
    </div>
  );
}
