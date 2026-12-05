import { useEffect, useState } from "react";
import { api } from "../../api";
import CollectionTagger from "./CollectionTagger";

const EMPTY = {
  title: "",
  subtitle: "",
  image: "",
  link: "/products",
  badge: "",
  order: 0,
  isActive: true,
  startAt: "",
  endAt: "",
};

// ISO date -> value for <input type="datetime-local">
const toInput = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  return new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};
const fmt = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "";

export default function AdminHome() {
  const [me, setMe] = useState(undefined); // undefined = checking, null = not logged in
  const [kind, setKind] = useState("slide");
  const [items, setItems] = useState([]);
  const [form, setForm] = useState(null); // null = closed, object = open (has id when editing)
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    api
      .get("/auth/me")
      .then((r) => setMe(r.data.user))
      .catch(() => setMe(null));
  }, []);

  const load = () =>
    api
      .get("/admin/home-items", { params: { kind } })
      .then((r) => setItems(r.data.items))
      .catch(() => setError("Could not load items"));

  useEffect(() => {
    if (me?.role === "admin") load();
  }, [me, kind]); // eslint-disable-line react-hooks/exhaustive-deps

  if (me === undefined)
    return <p className="p-6 text-slate-500">Checking access...</p>;
  if (!me || me.role !== "admin") {
    return (
      <p className="p-6 font-semibold text-red-600">
        Admin access only. Please login as admin.
      </p>
    );
  }

  const openNew = () => setForm({ ...EMPTY });
  const openEdit = (it) =>
    setForm({
      ...it,
      subtitle: it.subtitle || "",
      badge: it.badge || "",
      startAt: toInput(it.startAt),
      endAt: toInput(it.endAt),
    });

  const set = (k) => (e) =>
    setForm((f) => ({
      ...f,
      [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  // Computer se image chun kar server par upload karo, phir uska link form mein bhar do
  const upload = async (file) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      setError("Image 3MB se choti honi chahiye");
      return;
    }
    setUploading(true);
    setError("");
    try {
      const fd = new FormData();
      fd.append("image", file);
      const r = await api.post("/admin/upload", fd);
      setForm((f) => ({ ...f, image: r.data.url }));
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    const payload = {
      kind,
      title: form.title,
      subtitle: form.subtitle,
      image: form.image,
      link: form.link || "/products",
      badge: form.badge,
      order: Number(form.order) || 0,
      isActive: form.isActive,
      startAt: form.startAt ? new Date(form.startAt).toISOString() : null,
      endAt: form.endAt ? new Date(form.endAt).toISOString() : null,
    };
    try {
      if (form.id) await api.patch(`/admin/home-items/${form.id}`, payload);
      else await api.post("/admin/home-items", payload);
      setForm(null);
      load();
    } catch (err) {
      const d = err.response?.data;
      setError(
        d?.details?.map((x) => `${x.field}: ${x.message}`).join(", ") ||
          d?.message ||
          "Save failed",
      );
    } finally {
      setSaving(false);
    }
  };

  const toggle = async (it) => {
    await api.patch(`/admin/home-items/${it.id}`, { isActive: !it.isActive });
    load();
  };

  const remove = async (it) => {
    if (!window.confirm(`Delete "${it.title}"?`)) return;
    await api.delete(`/admin/home-items/${it.id}`);
    load();
  };

  const now = Date.now();
  const status = (it) => {
    if (!it.isActive)
      return { text: "Hidden", cls: "bg-slate-200 text-slate-600" };
    if (it.startAt && new Date(it.startAt) > now)
      return { text: "Scheduled", cls: "bg-amber-100 text-amber-700" };
    if (it.endAt && new Date(it.endAt) < now)
      return { text: "Expired", cls: "bg-rose-100 text-rose-700" };
    return { text: "Live", cls: "bg-emerald-100 text-emerald-700" };
  };

  const input =
    "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600";

  return (
    <div className="mx-auto max-w-4xl p-4">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-900">
          Home Page Manager
        </h1>
        <button
          onClick={openNew}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white"
        >
          + Add {kind === "slide" ? "Slide" : "Card"}
        </button>
      </div>

      <div className="mb-4 flex gap-2">
        {[
          ["slide", "Banner Slides"],
          ["card", "Cards below banner"],
        ].map(([k, label]) => (
          <button
            key={k}
            onClick={() => setKind(k)}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold ${
              kind === k
                ? "bg-indigo-600 text-white"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {error && (
        <p className="mb-3 rounded-lg bg-red-50 p-3 text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="space-y-3">
        {items.length === 0 && (
          <p className="text-slate-500">
            Nothing here yet. Click "Add" to create one.
          </p>
        )}
        {items.map((it) => {
          const st = status(it);
          return (
            <div
              key={it.id}
              className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
            >
              <img
                src={it.image}
                alt=""
                className={`shrink-0 rounded-lg object-cover ${kind === "slide" ? "h-16 w-32" : "h-16 w-16"}`}
              />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold text-slate-900">{it.title}</p>
                <p className="truncate text-xs text-slate-500">
                  {it.link} · order {it.order}
                  {it.badge && ` · badge: ${it.badge}`}
                </p>
                {(it.startAt || it.endAt) && (
                  <p className="text-xs text-slate-400">
                    {fmt(it.startAt) || "any time"} →{" "}
                    {fmt(it.endAt) || "no end"}
                  </p>
                )}
              </div>
              <span
                className={`rounded-full px-2 py-0.5 text-xs font-bold ${st.cls}`}
              >
                {st.text}
              </span>
              <div className="flex gap-2 text-sm">
                <button
                  onClick={() => toggle(it)}
                  className="text-slate-600 underline"
                >
                  {it.isActive ? "Hide" : "Show"}
                </button>
                <button
                  onClick={() => openEdit(it)}
                  className="text-indigo-600 underline"
                >
                  Edit
                </button>
                <button
                  onClick={() => remove(it)}
                  className="text-red-600 underline"
                >
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add / Edit form */}
      {form && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form
            onSubmit={save}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-2xl bg-white p-5"
          >
            <h2 className="text-lg font-black">
              {form.id ? "Edit" : "Add"} {kind === "slide" ? "Slide" : "Card"}
            </h2>

            <label className="block text-sm font-semibold">
              Title *
              <input
                required
                minLength={2}
                maxLength={80}
                className={input}
                value={form.title}
                onChange={set("title")}
                placeholder="Diwali Dhamaka Sale"
              />
            </label>
            <label className="block text-sm font-semibold">
              Subtitle
              <input
                maxLength={140}
                className={input}
                value={form.subtitle}
                onChange={set("subtitle")}
                placeholder="Up to 50% off"
              />
            </label>
            <div className="text-sm font-semibold">
              Image *{" "}
              <span className="font-normal text-slate-500">
                {kind === "slide"
                  ? "(wide, about 1200x500)"
                  : "(square, about 400x400)"}
              </span>
              <div className="mt-1 flex items-center gap-2">
                <label className="cursor-pointer rounded-lg bg-indigo-50 px-4 py-2 text-sm font-bold text-indigo-700 hover:bg-indigo-100">
                  {uploading ? "Uploading..." : "Computer se image chuno"}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    className="hidden"
                    disabled={uploading}
                    onChange={(e) => {
                      upload(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </label>
                <span className="text-xs text-slate-400">ya link paste karo</span>
              </div>
              <input
                required
                className={`${input} mt-2`}
                value={form.image}
                onChange={set("image")}
                placeholder="https://... ya upload karne par apne aap bharega"
              />
            </div>
            {form.image && (
              <img
                src={form.image}
                alt="Preview"
                className={`rounded-lg border object-cover ${kind === "slide" ? "h-28 w-full" : "h-28 w-28"}`}
                onError={(e) => (e.currentTarget.style.opacity = 0.3)}
              />
            )}
            <label className="block text-sm font-semibold">
              Opens (link)
              <select
                className={input}
                value=""
                onChange={(e) =>
                  e.target.value &&
                  setForm((f) => ({ ...f, link: e.target.value }))
                }
              >
                <option value="">Ready-made link chuno...</option>
                <option value="/products?tag=new-launches">
                  New Launches products
                </option>
                <option value="/products?tag=diwali">Diwali products</option>
                <option value="/products?sort=newest">New Arrivals</option>
                <option value="/products?maxPrice=999">Under ₹999</option>
                <option value="/products?maxPrice=499">Under ₹499</option>
                <option value="/products?sort=discount">
                  Top Deals (best discount)
                </option>
                <option value="/products?sort=rating">Top Rated</option>
                <option value="/categories">All Categories</option>
              </select>
              <input
                className={`${input} mt-2`}
                value={form.link}
                onChange={set("link")}
                placeholder="/products?tag=new-launches"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block text-sm font-semibold">
                Badge
                <input
                  maxLength={20}
                  className={input}
                  value={form.badge}
                  onChange={set("badge")}
                  placeholder="Live now"
                />
              </label>
              <label className="block text-sm font-semibold">
                Order (small = first)
                <input
                  type="number"
                  min={0}
                  max={999}
                  className={input}
                  value={form.order}
                  onChange={set("order")}
                />
              </label>
              <label className="block text-sm font-semibold">
                Show from (optional)
                <input
                  type="datetime-local"
                  className={input}
                  value={form.startAt}
                  onChange={set("startAt")}
                />
              </label>
              <label className="block text-sm font-semibold">
                Hide after (optional)
                <input
                  type="datetime-local"
                  className={input}
                  value={form.endAt}
                  onChange={set("endAt")}
                />
              </label>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={set("isActive")}
              />{" "}
              Active (visible on site)
            </label>

            {error && <p className="text-sm text-red-600">{error}</p>}

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setForm(null);
                  setError("");
                }}
                className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600"
              >
                Cancel
              </button>
              <button
                disabled={saving}
                className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}

      <CollectionTagger />
    </div>
  );
}
