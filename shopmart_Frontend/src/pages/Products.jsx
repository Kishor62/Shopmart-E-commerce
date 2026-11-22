import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronLeft, ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { api } from "../api";
import useCategories from "../hooks/useCategories";
import ProductCard from "../components/ProductCard";
import { Skeleton } from "../components/Skeleton";

const SORTS = [
  ["newest", "Newest"],
  ["price_asc", "Price: Low to High"],
  ["price_desc", "Price: High to Low"],
  ["rating", "Top Rated"],
  ["discount", "Best Discount"],
];
const PRICES = [
  ["", "Any price"],
  ["0-499", "Under ₹499"],
  ["0-999", "Under ₹999"],
  ["500-999", "₹500 - ₹999"],
  ["1000-1999", "₹1000 - ₹1999"],
  ["2000-3000", "₹2000 - ₹3000"],
];
const LIMIT = 20;

// URL: /products?q=&category=&sort=&minPrice=&maxPrice=&page=
export default function Products() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const category = params.get("category") || "";
  const tag = params.get("tag") || "";
  const sort = params.get("sort") || "newest";
  const minPrice = params.get("minPrice") || "";
  const maxPrice = params.get("maxPrice") || "";
  const page = Math.max(1, Number(params.get("page")) || 1);

  const categories = useCategories();
  const [data, setData] = useState({ products: [], total: 0, pages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const filterKey = [q, category, tag, sort, minPrice, maxPrice, page].join("|");
  const lastFilterKey = useRef("");

  const priceKey = minPrice || maxPrice ? `${minPrice || 0}-${maxPrice}` : "";

  const set = (next) => {
    const p = new URLSearchParams(params);
    Object.entries({ page: "", ...next }).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    setParams(p);
  };
  const setPrice = (v) => {
    const [min, max] = v ? v.split("-") : ["", ""];
    set({ minPrice: min && min !== "0" ? min : "", maxPrice: max || "" });
  };

  useEffect(() => {
    const controller = new AbortController();
    // Filter badla = skeleton + upar scroll. Sirf auto-refresh = chupchap update.
    const filtersChanged = lastFilterKey.current !== filterKey;
    lastFilterKey.current = filterKey;
    if (filtersChanged) {
      setLoading(true);
      window.scrollTo({ top: 0 });
    }
    setError("");
    const query = { page, limit: LIMIT, sort, ...(category && { category }), ...(tag && { tag }), ...(minPrice && { minPrice }), ...(maxPrice && { maxPrice }) };
    const req = q
      ? api.get("/products/search", { params: { q, page, limit: LIMIT }, signal: controller.signal })
      : api.get("/products", { params: query, signal: controller.signal });
    req
      .then((r) => setData({ products: r.data.products || [], total: r.data.total ?? 0, pages: r.data.pages || 1 }))
      .catch((e) => e.name !== "CanceledError" && setError("Products load nahi hue. Backend chal raha hai?"))
      .finally(() => setLoading(false));
    // tab par wapas aane par list dubara (admin ne naye products/offers lagaye ho sakte hain)
    const onVisible = () => document.visibilityState === "visible" && setReloadKey((k) => k + 1);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      controller.abort();
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [q, category, tag, sort, minPrice, maxPrice, page, reloadKey]);

  const hasFilters = category || priceKey || q || tag;
  const title = q
    ? `Results for "${q}"`
    : tag
    ? `${tag.replace(/-/g, " ").replace(/\b\w/g, (m) => m.toUpperCase())} Collection`
    : maxPrice && !minPrice && !category
    ? `Under ₹${Number(maxPrice).toLocaleString("en-IN")}`
    : category ? categories?.find((c) => c.slug === category)?.name || category : "All Products";

  const Filters = (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-900">Category</h3>
        <div className="space-y-1">
          {[{ slug: "", name: "All" }, ...(categories || [])].map((c) => (
            <button
              key={c.slug}
              onClick={() => set({ category: c.slug, q: "" })}
              className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${category === c.slug ? "bg-blue-50 font-semibold text-blue-600" : "text-slate-600 hover:bg-slate-50"}`}
            >
              {c.name}
            </button>
          ))}
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-bold text-slate-900">Price</h3>
        <div className="space-y-1">
          {PRICES.map(([v, l]) => (
            <label key={l} className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50">
              <input type="radio" name="price" checked={priceKey === v} onChange={() => setPrice(v)} className="accent-blue-600" />
              {l}
            </label>
          ))}
        </div>
      </div>
      {hasFilters && (
        <button onClick={() => setParams({})} className="text-sm font-semibold text-rose-600">
          Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-4 lg:grid lg:grid-cols-[230px_1fr] lg:gap-6">
      <aside className="sticky top-20 hidden h-fit rounded-2xl border border-slate-200 bg-white p-4 lg:block">{Filters}</aside>

      <div>
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-slate-900">{title}</h1>
            {!loading && !error && <p className="text-sm text-slate-500">{data.total} products</p>}
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setFiltersOpen(true)} className="flex h-10 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 text-sm lg:hidden">
              <SlidersHorizontal size={16} /> Filters
            </button>
            {!q && (
              <select value={sort} onChange={(e) => set({ sort: e.target.value === "newest" ? "" : e.target.value })} aria-label="Sort" className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm outline-none focus:border-blue-600">
                {SORTS.map(([v, l]) => (
                  <option key={v} value={v}>{l}</option>
                ))}
              </select>
            )}
          </div>
        </div>

        {error ? (
          <p className="rounded-xl bg-red-50 py-12 text-center text-sm text-red-600">{error}</p>
        ) : loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {[...Array(8)].map((_, i) => <Skeleton key={i} className="h-64" />)}
          </div>
        ) : data.products.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-5xl">🔍</p>
            <p className="mt-2 font-semibold text-slate-800">Koi product nahi mila</p>
            <button onClick={() => setParams({})} className="mt-3 text-sm font-semibold text-blue-600">Filters hatao</button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {data.products.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
        )}

        {data.pages > 1 && !loading && (
          <div className="mt-6 flex items-center justify-center gap-3">
            <button disabled={page <= 1} onClick={() => set({ page: String(page - 1) })} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-300 bg-white disabled:opacity-40"><ChevronLeft size={18} /></button>
            <span className="text-sm text-slate-600">Page {page} of {data.pages}</span>
            <button disabled={page >= data.pages} onClick={() => set({ page: String(page + 1) })} className="grid h-10 w-10 place-items-center rounded-lg border border-slate-300 bg-white disabled:opacity-40"><ChevronRight size={18} /></button>
          </div>
        )}
      </div>

      {/* Mobile filter drawer */}
      {filtersOpen && (
        <div className="fixed inset-0 z-[70] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setFiltersOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 max-h-[80vh] overflow-y-auto rounded-t-3xl bg-white p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-lg font-bold">Filters</h2>
              <button onClick={() => setFiltersOpen(false)} aria-label="Close"><X size={22} /></button>
            </div>
            {Filters}
            <button onClick={() => setFiltersOpen(false)} className="mt-6 h-12 w-full rounded-xl bg-blue-600 font-semibold text-white">Show results</button>
          </div>
        </div>
      )}
    </div>
  );
}
