import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { getErrorMessage } from "../../context/AuthContext";
import DashboardTable from "./DashboardTable";
import ImageUpload from "./ImageUpload";
import { ErrorNote, PageHeader, inputCls } from "./DashboardCard";
import { useConfirm, useToast } from "./Feedback";
import { rowId } from "./format";

/**
 * Ek hi component se: list + search + pagination + delete, aur add/edit (popup form ya alag page).
 *  - Popup form: `fields`, `create`, `update` do.
 *  - Alag page par add/edit: `addTo="/admin/products/add"` aur `editTo={(row) => "/admin/products/edit/" + row.id}` do.
 *  - Sirf dekhne ke liye: `readOnly`.
 *
 * fields: [{ name, label, type: text|number|select|textarea|checkbox|image|datetime-local, options?, required?, full? }]
 */
export default function ResourcePage({
  title,
  singular,
  list,
  create,
  update,
  remove,
  columns,
  fields = [],
  emptyForm = {},
  toForm = (x) => x,
  toPayload = (f) => f,
  readOnly = false,
  addTo,
  editTo,
  rowActions, // (row) => ReactNode, extra buttons har row ke liye
  extraParams,
  toolbar,
  searchable = true,
  searchPlaceholder = "Search...",
}) {
  const toast = useToast();
  const confirm = useConfirm();

  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [q, setQ] = useState("");
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [form, setForm] = useState(null); // null = band, object = khula
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const paramKey = JSON.stringify(extraParams || {});

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const r = await list({ page, limit: 10, q: query || undefined, ...JSON.parse(paramKey) });
      setRows(r.items);
      setPages(r.pages || 1);
      setTotal(r.total ?? r.items.length);
    } catch (err) {
      setRows([]);
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [list, page, query, paramKey]);

  useEffect(() => {
    load();
  }, [load]);

  // Filter ya search badle to pehle page par jao
  useEffect(() => {
    setPage(1);
  }, [paramKey, query]);

  const openNew = () => {
    setFormError("");
    setForm({ ...emptyForm });
  };
  const openEdit = (row) => {
    setFormError("");
    setForm({ ...toForm(row), id: rowId(row) });
  };

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError("");
    try {
      const payload = toPayload(form);
      if (form.id) await update(form.id, payload);
      else await create(payload);
      toast(`${singular} save ho gaya`);
      setForm(null);
      load();
    } catch (err) {
      setFormError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const del = async (row) => {
    const ok = await confirm({
      title: `${singular} delete karna hai?`,
      message: "Ye wapas nahi aayega.",
      danger: true,
    });
    if (!ok) return;
    try {
      await remove(rowId(row));
      toast(`${singular} delete ho gaya`);
      load();
    } catch (err) {
      toast(getErrorMessage(err), "error");
    }
  };

  const btn = "grid h-8 w-8 place-items-center rounded-lg";
  const cols = readOnly
    ? columns
    : [
        ...columns,
        {
          key: "_actions",
          label: "",
          className: "w-28",
          render: (row) => (
            <div className="flex justify-end gap-1">
              {rowActions?.(row)}
              {editTo ? (
                <Link to={editTo(row)} aria-label="Edit" className={`${btn} text-indigo-600 hover:bg-indigo-50`}>
                  <Pencil size={16} />
                </Link>
              ) : (
                <button onClick={() => openEdit(row)} aria-label="Edit" className={`${btn} text-indigo-600 hover:bg-indigo-50`}>
                  <Pencil size={16} />
                </button>
              )}
              {remove && (
                <button onClick={() => del(row)} aria-label="Delete" className={`${btn} text-rose-600 hover:bg-rose-50`}>
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          ),
        },
      ];

  const renderField = (f) => {
    const val = form[f.name] ?? "";
    const set = (v) => setForm((o) => ({ ...o, [f.name]: v }));
    const wrap = f.full || f.type === "textarea" || f.type === "image" ? "sm:col-span-2" : "";

    if (f.type === "image") {
      return (
        <div key={f.name} className={wrap}>
          <ImageUpload label={f.label} value={val} onChange={set} wide={f.wide} required={f.required} />
        </div>
      );
    }
    if (f.type === "checkbox") {
      return (
        <label key={f.name} className={`flex items-center gap-2 text-sm font-semibold ${wrap}`}>
          <input type="checkbox" checked={!!form[f.name]} onChange={(e) => set(e.target.checked)} /> {f.label}
        </label>
      );
    }
    return (
      <label key={f.name} className={`block text-sm font-semibold ${wrap}`}>
        {f.label}
        {f.type === "select" ? (
          <select className={`${inputCls} mt-1`} value={val} onChange={(e) => set(e.target.value)} required={f.required}>
            <option value="">Chuno...</option>
            {(f.options || []).map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        ) : f.type === "textarea" ? (
          <textarea className={`${inputCls} mt-1`} rows={3} value={val} onChange={(e) => set(e.target.value)} required={f.required} placeholder={f.placeholder} />
        ) : (
          <input
            className={`${inputCls} mt-1`}
            type={f.type || "text"}
            value={val}
            min={f.min}
            max={f.max}
            step={f.step}
            required={f.required}
            placeholder={f.placeholder}
            onChange={(e) => set(e.target.value)}
          />
        )}
      </label>
    );
  };

  const addBtn = "inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-bold text-white hover:bg-indigo-700";

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={`${total} total`}
        actions={
          !readOnly &&
          (addTo ? (
            <Link to={addTo} className={addBtn}>
              <Plus size={16} /> Add {singular}
            </Link>
          ) : (
            <button onClick={openNew} className={addBtn}>
              <Plus size={16} /> Add {singular}
            </button>
          ))
        }
      />

      {(searchable || toolbar) && (
        <div className="mb-3 flex flex-wrap items-center gap-3">
          {searchable && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setQuery(q.trim());
              }}
              className="relative w-full max-w-xs"
            >
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                value={q}
                onChange={(e) => {
                  setQ(e.target.value);
                  if (!e.target.value) setQuery("");
                }}
                placeholder={searchPlaceholder}
                className="h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm outline-none focus:border-indigo-600"
              />
            </form>
          )}
          {toolbar}
        </div>
      )}

      <ErrorNote>{error}</ErrorNote>

      <div className="rounded-2xl border border-slate-200 bg-white">
        <DashboardTable columns={cols} rows={rows} loading={loading} ctx={{ reload: load }} />
        {pages > 1 && (
          <div className="flex items-center justify-between border-t border-slate-100 px-4 py-3 text-sm text-slate-500">
            <span>
              Page {page} of {pages}
            </span>
            <div className="flex gap-2">
              <button disabled={page <= 1} onClick={() => setPage((p) => p - 1)} aria-label="Previous page" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40">
                <ChevronLeft size={16} />
              </button>
              <button disabled={page >= pages} onClick={() => setPage((p) => p + 1)} aria-label="Next page" className="grid h-8 w-8 place-items-center rounded-lg border border-slate-200 disabled:opacity-40">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {form && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <form onSubmit={save} className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white p-5">
            <h2 className="mb-4 text-lg font-black">
              {form.id ? "Edit" : "Add"} {singular}
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">{fields.map(renderField)}</div>
            <ErrorNote>{formError}</ErrorNote>
            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setForm(null)} className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600">
                Cancel
              </button>
              <button disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white disabled:opacity-60">
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
