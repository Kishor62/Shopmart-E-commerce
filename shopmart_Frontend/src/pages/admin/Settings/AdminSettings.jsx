import { useEffect, useState } from "react";
import { adminApi } from "../../../services/adminService";
import { getErrorMessage } from "../../../context/AuthContext";

const DEFAULTS = {
  storeName: "ShopMart",
  supportEmail: "",
  supportPhone: "",
  freeShippingAbove: 499,
  shippingFee: 40,
  codEnabled: true,
};

const input =
  "mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600";

export default function AdminSettings() {
  const [f, setF] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ text: "", ok: true });

  useEffect(() => {
    adminApi.settings
      .get()
      .then((s) => setF({ ...DEFAULTS, ...s }))
      .catch(() => {}) // route na ho to defaults dikhao
      .finally(() => setLoading(false));
  }, []);

  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg({ text: "", ok: true });
    try {
      await adminApi.settings.save({
        storeName: f.storeName,
        supportEmail: f.supportEmail,
        supportPhone: f.supportPhone,
        freeShippingAbove: Number(f.freeShippingAbove) || 0,
        shippingFee: Number(f.shippingFee) || 0,
        codEnabled: !!f.codEnabled,
      });
      setMsg({ text: "Settings save ho gayi", ok: true });
    } catch (err) {
      setMsg({ text: getErrorMessage(err), ok: false });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="mb-4 text-2xl font-black text-slate-900">Settings</h1>
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
        <label className="block text-sm font-semibold">
          Store name
          <input className={input} value={f.storeName} onChange={set("storeName")} disabled={loading} />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold">
            Support email
            <input type="email" className={input} value={f.supportEmail} onChange={set("supportEmail")} disabled={loading} />
          </label>
          <label className="block text-sm font-semibold">
            Support phone
            <input className={input} value={f.supportPhone} onChange={set("supportPhone")} disabled={loading} />
          </label>
          <label className="block text-sm font-semibold">
            Free delivery above (₹)
            <input type="number" min="0" className={input} value={f.freeShippingAbove} onChange={set("freeShippingAbove")} disabled={loading} />
          </label>
          <label className="block text-sm font-semibold">
            Shipping fee (₹)
            <input type="number" min="0" className={input} value={f.shippingFee} onChange={set("shippingFee")} disabled={loading} />
          </label>
        </div>
        <label className="flex items-center gap-2 text-sm font-semibold">
          <input type="checkbox" checked={!!f.codEnabled} onChange={set("codEnabled")} /> Cash on Delivery allow karo
        </label>

        {msg.text && <p className={`text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</p>}

        <button disabled={saving || loading} className="rounded-lg bg-indigo-600 px-6 py-2 text-sm font-bold text-white disabled:opacity-60">
          {saving ? "Saving..." : "Save settings"}
        </button>
      </form>
    </div>
  );
}
