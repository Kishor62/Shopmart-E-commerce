import { useState } from "react";
import { api } from "../../api";
import { getErrorMessage } from "../../context/AuthContext";
import useCategories from "../../hooks/useCategories";

// Admin: "Diwali" jaisa collection tag bahut saare products par ek saath lagao / hatao.
// Banner ka link /products?tag=diwali hoga to wahi products khulenge.
export default function CollectionTagger() {
  const categories = useCategories();
  const [f, setF] = useState({ tag: "diwali", category: "", maxPrice: "", minDiscount: "20" });
  const [msg, setMsg] = useState({ text: "", ok: true });
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

  const run = async (action) => {
    setBusy(true);
    setMsg({ text: "", ok: true });
    try {
      const body = { tag: f.tag.trim().toLowerCase(), action };
      if (f.category) body.category = f.category;
      if (f.maxPrice) body.maxPrice = Number(f.maxPrice);
      if (f.minDiscount) body.minDiscount = Number(f.minDiscount);
      const r = await api.patch("/admin/products/tag", body);
      setMsg({
        text: `${r.data.modified} products ${action === "add" ? "par tag laga" : "se tag hata"} (${r.data.matched} match hue). Link: /products?tag=${body.tag}`,
        ok: true,
      });
    } catch (err) {
      setMsg({ text: getErrorMessage(err), ok: false });
    } finally {
      setBusy(false);
    }
  };

  const input = "mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none focus:border-indigo-500";

  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5">
      <h2 className="text-lg font-bold">Collection tag (Diwali, Sale...)</h2>
      <p className="mb-4 text-sm text-slate-500">
        Jin products par tag lagega, wahi banner/card dabane par dikhenge. Filter jitne doge, utne hi products chunenge.
      </p>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <label className="block text-sm font-semibold">
          Tag *
          <input list="tags" className={input} value={f.tag} onChange={set("tag")} placeholder="diwali" />
          <datalist id="tags">
            <option value="diwali" />
            <option value="new-year" />
            <option value="sale" />
            <option value="festive" />
          </datalist>
        </label>
        <label className="block text-sm font-semibold">
          Category
          <select className={input} value={f.category} onChange={set("category")}>
            <option value="">Sab categories</option>
            {(categories || []).map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm font-semibold">
          Max price (₹)
          <input type="number" min="0" className={input} value={f.maxPrice} onChange={set("maxPrice")} placeholder="999" />
        </label>
        <label className="block text-sm font-semibold">
          Min discount (%)
          <input type="number" min="0" max="100" className={input} value={f.minDiscount} onChange={set("minDiscount")} placeholder="20" />
        </label>
      </div>
      <div className="mt-4 flex gap-2">
        <button disabled={busy || !f.tag.trim()} onClick={() => run("add")} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-bold text-white disabled:opacity-60">
          Tag lagao
        </button>
        <button disabled={busy || !f.tag.trim()} onClick={() => run("remove")} className="rounded-lg border border-rose-300 px-5 py-2 text-sm font-bold text-rose-600 disabled:opacity-60">
          Tag hatao
        </button>
      </div>
      {msg.text && <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-700" : "text-red-600"}`}>{msg.text}</p>}
    </section>
  );
}
