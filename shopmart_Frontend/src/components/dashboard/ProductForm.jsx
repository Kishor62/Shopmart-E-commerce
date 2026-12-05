import { useState } from "react";
import { Link } from "react-router-dom";
import { getErrorMessage } from "../../context/AuthContext";
import useCategories from "../../hooks/useCategories";
import ImageUpload from "./ImageUpload";
import { ErrorNote, btnPrimary, inputCls } from "./DashboardCard";

const EMPTY = {
  title: "",
  brand: "",
  category: "",
  price: "",
  discountPercentage: 0,
  stock: 0,
  thumbnail: "",
  description: "",
  tags: "",
};

// AddProduct aur EditProduct dono ka form. onSubmit(payload) aapke API ko call karta hai.
export default function ProductForm({ initial, submitLabel = "Save product", onSubmit }) {
  const categories = useCategories();
  const [f, setF] = useState(() => ({
    ...EMPTY,
    ...(initial || {}),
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
      await onSubmit({
        title: f.title.trim(),
        brand: f.brand.trim(),
        category: f.category,
        price: Number(f.price),
        discountPercentage: Number(f.discountPercentage) || 0,
        stock: Number(f.stock) || 0,
        thumbnail: f.thumbnail,
        images: f.thumbnail ? [f.thumbnail] : [],
        description: f.description,
        tags: String(f.tags || "")
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      });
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
          <ImageUpload label="Product image *" value={f.thumbnail} onChange={(v) => setF((o) => ({ ...o, thumbnail: v }))} required />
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
