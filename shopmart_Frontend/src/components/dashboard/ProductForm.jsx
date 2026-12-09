import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus, Trash2 } from "lucide-react";
import { getErrorMessage } from "../../context/AuthContext";
import useCategories from "../../hooks/useCategories";
import MultiImageUpload from "./MultiImageUpload";
import { ErrorNote, btnPrimary, inputCls } from "./DashboardCard";

// specs array [{label,value}] ya object {RAM:"12 GB"} dono ko form ki rows banao
const toSpecRows = (sp) =>
  Array.isArray(sp)
    ? sp.filter((x) => x && x.label).map((x) => ({ label: x.label, value: String(x.value ?? "") }))
    : sp && typeof sp === "object"
    ? Object.entries(sp).map(([label, value]) => ({ label, value: String(value) }))
    : [];

const EMPTY = {
  title: "",
  brand: "",
  category: "",
  price: "",
  discountPercentage: 0,
  stock: 0,
  images: [],
  specs: [],
  description: "",
  tags: "",
};

// AddProduct aur EditProduct dono ka form. onSubmit(payload) aapke API ko call karta hai.
export default function ProductForm({ initial, submitLabel = "Save product", onSubmit }) {
  const categories = useCategories();
  const [f, setF] = useState(() => ({
    ...EMPTY,
    ...(initial || {}),
    images: initial?.images?.length ? initial.images : initial?.thumbnail ? [initial.thumbnail] : [],
    specs: toSpecRows(initial?.specs),
    tags: Array.isArray(initial?.tags) ? initial.tags.join(", ") : initial?.tags || "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    try {
      if (!f.images.length) throw new Error("Kam se kam 1 image jodo");
      const specs = f.specs.map((r) => ({ label: r.label.trim(), value: r.value.trim() })).filter((r) => r.label && r.value);
      const base = {
        title: f.title.trim(),
        brand: f.brand.trim(),
        category: f.category,
        price: Number(f.price),
        discountPercentage: Number(f.discountPercentage) || 0,
        stock: Number(f.stock) || 0,
        thumbnail: f.images[0],
        images: f.images,
        description: f.description,
        tags: String(f.tags || "")
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      };
      try {
        await onSubmit(specs.length ? { ...base, specs } : base);
      } catch (err) {
        // Backend ka Product model/validator `specs` na le to baaki product phir bhi save karo
        if (specs.length && err?.response?.status === 400) await onSubmit(base);
        else throw err;
      }
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const label = "block text-sm font-semibold";

  return (
    <form onSubmit={submit} className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={`${label} sm:col-span-2`}>
          Title *
          <input required minLength={2} className={`${inputCls} mt-1`} value={f.title} onChange={set("title")} />
        </label>
        <label className={label}>
          Brand
          <input className={`${inputCls} mt-1`} value={f.brand} onChange={set("brand")} />
        </label>
        <label className={label}>
          Category *
          <select required className={`${inputCls} mt-1`} value={f.category} onChange={set("category")}>
            <option value="">Chuno...</option>
            {(categories || []).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className={label}>
          MRP / Price (₹) *
          <input required type="number" min="0" step="any" className={`${inputCls} mt-1`} value={f.price} onChange={set("price")} />
        </label>
        <label className={label}>
          Discount (%)
          <input type="number" min="0" max="100" step="any" className={`${inputCls} mt-1`} value={f.discountPercentage} onChange={set("discountPercentage")} />
        </label>
        <label className={label}>
          Stock (inventory)
          <input type="number" min="0" className={`${inputCls} mt-1`} value={f.stock} onChange={set("stock")} />
        </label>
        <label className={label}>
          Tags (comma se alag)
          <input className={`${inputCls} mt-1`} placeholder="new-launches, diwali" value={f.tags} onChange={set("tags")} />
        </label>
        <div className="sm:col-span-2">
          <MultiImageUpload value={f.images} onChange={(v) => setF((o) => ({ ...o, images: v }))} required />
        </div>

        <div className="sm:col-span-2">
          <p className="text-sm font-semibold">
            Product highlights / specs <span className="font-normal text-slate-400">(product page par "Product Highlights" mein dikhte hain)</span>
          </p>
          <div className="mt-2 space-y-2">
            {f.specs.map((r, i) => (
              <div key={i} className="flex gap-2">
                <input className={inputCls} placeholder="Jaise: RAM" value={r.label} onChange={(e) => setF((o) => ({ ...o, specs: o.specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) }))} />
                <input className={inputCls} placeholder="Jaise: 12 GB" value={r.value} onChange={(e) => setF((o) => ({ ...o, specs: o.specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)) }))} />
                <button type="button" aria-label="Row hatao" onClick={() => setF((o) => ({ ...o, specs: o.specs.filter((_, j) => j !== i) }))} className="grid h-10 w-10 shrink-0 place-items-center rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setF((o) => ({ ...o, specs: [...o.specs, { label: "", value: "" }] }))} className="mt-2 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
            <Plus size={15} /> Highlight jodo
          </button>
        </div>
        <label className={`${label} sm:col-span-2`}>
          Description
          <textarea rows={4} className={`${inputCls} mt-1`} value={f.description} onChange={set("description")} />
        </label>
      </div>

      <ErrorNote>{error}</ErrorNote>

      <div className="flex justify-end gap-2">
        <Link to="/admin/products" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">
          Cancel
        </Link>
        <button disabled={saving} className={btnPrimary}>
          {saving ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
