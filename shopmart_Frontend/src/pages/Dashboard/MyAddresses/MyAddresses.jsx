import { useEffect, useState } from "react";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import { getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { EmptyState, ErrorNote, Loader, PageHeader, btnPrimary, inputCls } from "../../../components/dashboard/DashboardCard";
import { useConfirm, useToast } from "../../../components/dashboard/Feedback";
import { addressLines } from "../../../components/dashboard/format";

// Address ke fields. Ye aapke backend ke addressSchema (validators/schemas.js) se match hone chahiye.
// Aapke schema mein naam alag hon (jaise `street`, `zip`) to sirf yahan `name` badlo.
const FIELDS = [
  { name: "label", label: "Label (Home / Work)", placeholder: "Home", half: true },
  { name: "name", label: "Full name", required: true, half: true },
  { name: "phone", label: "Phone", required: true, type: "tel", half: true },
  { name: "pincode", label: "Pincode", required: true, pattern: "\\d{6}", maxLength: 6, half: true },
  { name: "line1", label: "Address (house no, street, area)", required: true },
  { name: "city", label: "City", required: true, half: true },
  { name: "state", label: "State", required: true, half: true },
];

const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.name, ""]));
const idOf = (a) => a.id ?? a._id;

export default function MyAddresses() {
  const toast = useToast();
  const confirm = useConfirm();
  const [addresses, setAddresses] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null); // null = band
  const [formError, setFormError] = useState("");
  const [saving, setSaving] = useState(false);

  const load = () =>
    accountApi
      .me()
      .then((u) => setAddresses(u.addresses || []))
      .catch((e) => {
        setAddresses([]);
        setError(getErrorMessage(e));
      });

  useEffect(() => {
    load();
  }, []);

  const openNew = () => {
    setFormError("");
    setForm({ ...EMPTY });
  };
  const openEdit = (a) => {
    setFormError("");
    setForm({ ...EMPTY, ...Object.fromEntries(FIELDS.map((f) => [f.name, a[f.name] ?? ""])), id: idOf(a) });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    const { id, ...values } = form;
    const body = Object.fromEntries(Object.entries(values).filter(([, v]) => String(v).trim() !== "").map(([k, v]) => [k, String(v).trim()]));
    try {
      if (id) await accountApi.updateAddress(id, body);
      else await accountApi.addAddress(body);
      toast(id ? "Address update ho gaya" : "Address save ho gaya");
      setForm(null);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const del = async (a) => {
    const ok = await confirm({ title: "Address delete karna hai?", message: addressLines(a).slice(0, 2).join(", "), danger: true });
    if (!ok) return;
    try {
      await accountApi.deleteAddress(idOf(a));
      toast("Address delete ho gaya");
      load();
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  if (!addresses) return <Loader />;

  return (
    <div>
      <PageHeader title="My Addresses" subtitle="Delivery ke liye saved addresses" actions={<button onClick={openNew} className={btnPrimary}><Plus size={16} /> Add address</button>} />
      <ErrorNote>{error}</ErrorNote>

      {addresses.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white">
          <EmptyState icon={MapPin} title="Koi address save nahi hai" text="Address save karoge to checkout tez ho jayega." action={<button onClick={openNew} className={btnPrimary}><Plus size={16} /> Pehla address jodo</button>} />
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((a) => (
            <div key={idOf(a)} className="rounded-2xl border border-slate-200 bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold capitalize text-indigo-700">{a.label || a.type || "Address"}</span>
                <div className="flex gap-1">
                  <button onClick={() => openEdit(a)} aria-label="Edit" className="grid h-8 w-8 place-items-center rounded-lg text-indigo-600 hover:bg-indigo-50"><Pencil size={16} /></button>
                  <button onClick={() => del(a)} aria-label="Delete" className="grid h-8 w-8 place-items-center rounded-lg text-rose-600 hover:bg-rose-50"><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="text-sm text-slate-700">
                {addressLines(a).map((l, i) => <p key={i} className={i === 0 ? "font-bold text-slate-900" : ""}>{l}</p>)}
              </div>
            </div>
          ))}
        </div>
      )}

      {form && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-5">
            <h2 className="mb-4 text-lg font-black">{form.id ? "Address edit karo" : "Naya address"}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {FIELDS.map((f) => (
                <label key={f.name} className={`block text-sm font-semibold ${f.half ? "" : "sm:col-span-2"}`}>
                  {f.label}
                  <input
                    className={`${inputCls} mt-1`}
                    type={f.type || "text"}
                    required={f.required}
                    pattern={f.pattern}
                    maxLength={f.maxLength}
                    placeholder={f.placeholder}
                    value={form[f.name]}
                    onChange={(e) => setForm((o) => ({ ...o, [f.name]: e.target.value }))}
                  />
                </label>
              ))}
            </div>
            <ErrorNote>{formError}</ErrorNote>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600">Cancel</button>
              <button disabled={saving} className={btnPrimary}>{saving ? "Saving..." : "Save address"}</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
