import { useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, ShoppingCart, X } from "lucide-react";
import { api } from "../api";
import useCategories from "../hooks/useCategories";
import { useCart } from "../context/CartContext";
import ProductCard from "../components/ProductCard";
import { Skeleton } from "../components/Skeleton";

const SORTS = [
  ["newest", "Newest"],
  ["price_asc", "Price: Low to High"],
  ["price_desc", "Price: High to Low"],
  ["rating", "Top Rated"],
  ["discount", "Best Discount"],
];

// Flipkart jaisa: left mein category list, right mein us category ke products
export default function Categories() {
  const [params, setParams] = useSearchParams();
  const active = params.get("c") || "all";
  const sort = params.get("sort") || "newest";
  const { totalItems = 0 } = useCart();

  const categories = useCategories();
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);
  const scrollRef = useRef(null);
  const sentinelRef = useRef(null);
  const [error, setError] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [query, setQuery] = useState("");

  const update = (next) => {
    const p = new URLSearchParams(params);
    Object.entries(next).forEach(([k, v]) =>
      v && v !== "all" && v !== "newest" ? p.set(k, v) : p.delete(k),
    );
    setParams(p, { replace: true });
  };

  // Category / sort / search badalne par page 1 se shuru
  useEffect(() => {
    setPage(1);
    scrollRef.current?.scrollTo({ top: 0 });
  }, [active, sort, query]);

  // Products laao: page 1 = replace, page 2+ = neeche jodo (infinite scroll)
  useEffect(() => {
    const controller = new AbortController();
    const q = query.trim();
    const t = setTimeout(
      () => {
        page === 1 ? setLoading(true) : setLoadingMore(true);
        setError("");
        const req = q
          ? api.get("/products/search", {
              params: { q, page, limit: 20 },
              signal: controller.signal,
            })
          : api.get("/products", {
              params: {
                page,
                limit: 20,
                sort,
                ...(active !== "all" && { category: active }),
              },
              signal: controller.signal,
            });
        req
          .then((r) => {
            setProducts((old) =>
              page === 1 ? r.data.products : [...old, ...r.data.products],
            );
            setTotal(r.data.total ?? r.data.products.length);
            setPages(r.data.pages || 1);
          })
          .catch(
            (e) =>
              e.name !== "CanceledError" && setError("Products load nahi hue"),
          )
          .finally(() => {
            setLoading(false);
            setLoadingMore(false);
          });
      },
      q && page === 1 ? 400 : 0,
    );
    return () => {
      clearTimeout(t);
      controller.abort();
    };
  }, [active, sort, query, page]);

  // Neeche tak scroll karte hi agla page
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el || loading || loadingMore || page >= pages) return;
    const io = new IntersectionObserver(
      ([e]) => e.isIntersecting && setPage((p) => p + 1),
      { root: scrollRef.current, rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [loading, loadingMore, page, pages, products.length]);

  const list = [
    { slug: "all", name: "All", icon: "🛍️" },
    ...(categories || []),
  ];
  const activeName = query
    ? `Results for "${query}"`
    : list.find((c) => c.slug === active)?.name || "Products";

  return (
    <section className="mx-auto flex h-[calc(100vh-64px)] max-w-6xl flex-col bg-white md:my-4 md:h-[calc(100vh-96px)] md:overflow-hidden md:rounded-2xl md:border md:border-slate-200">
      {/* Header */}
      <div className="border-b border-slate-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-black text-slate-900">All Categories</h1>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setShowSearch((s) => !s)}
              aria-label="Search"
              className="text-slate-700"
            >
              {showSearch ? <X size={22} /> : <Search size={22} />}
            </button>
            <Link
              to="/cart"
              aria-label="Cart"
              className="relative text-slate-700"
            >
              <ShoppingCart size={22} />
              {totalItems > 0 && (
                <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">
                  {totalItems}
                </span>
              )}
            </Link>
          </div>
        </div>
        {showSearch && (
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search products..."
            className="mt-3 h-11 w-full rounded-xl border border-slate-300 px-4 text-sm outline-none focus:border-blue-600"
          />
        )}
      </div>

      <div className="flex min-h-0 flex-1">
        {/* Left: categories */}
        <nav className="w-24 shrink-0 overflow-y-auto bg-slate-100 pb-24 sm:w-36">
          {categories === null
            ? [...Array(7)].map((_, i) => (
                <Skeleton key={i} className="m-2 h-20" />
              ))
            : list.map((c) => {
                const on = c.slug === active && !query;
                return (
                  <button
                    key={c.slug}
                    onClick={() => {
                      setQuery("");
                      update({ c: c.slug });
                    }}
                    className={`relative flex w-full flex-col items-center gap-1.5 px-1 py-4 text-center text-xs font-semibold transition ${
                      on
                        ? "bg-white text-blue-600"
                        : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    {on && (
                      <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-blue-600" />
                    )}
                    <span
                      className={`grid h-12 w-12 place-items-center rounded-full text-2xl ${on ? "bg-blue-50" : "bg-white"}`}
                    >
                      {c.image ? (
                        <img
                          src={c.image}
                          alt=""
                          className="h-8 w-8 object-contain"
                        />
                      ) : (
                        c.icon || "🛍️"
                      )}
                    </span>
                    {c.name}
                  </button>
                );
              })}
        </nav>

        {/* Right: products */}
        <div
          ref={scrollRef}
          className="min-w-0 flex-1 overflow-y-auto bg-white pb-24"
        >
          <div className="sticky top-0 z-10 flex items-center justify-between gap-2 border-b border-slate-100 bg-white px-3 py-2.5">
            <div className="min-w-0">
              <h2 className="truncate text-[15px] font-bold text-slate-900">
                {activeName}
              </h2>
              {!loading && (
                <p className="text-xs text-slate-500">{total} products</p>
              )}
            </div>
            {!query && (
              <select
                value={sort}
                onChange={(e) => update({ sort: e.target.value })}
                aria-label="Sort"
                className="h-9 max-w-[9.5rem] shrink-0 rounded-lg border border-slate-300 bg-white px-2 text-xs text-slate-700 outline-none focus:border-blue-600"
              >
                {SORTS.map(([v, l]) => (
                  <option key={v} value={v}>
                    {l}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="p-3">
            {error ? (
              <p className="py-16 text-center text-sm text-red-600">{error}</p>
            ) : loading ? (
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
                {[...Array(6)].map((_, i) => (
                  <Skeleton key={i} className="h-60" />
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="py-16 text-center">
                <p className="text-4xl">🔍</p>
                <p className="mt-2 font-semibold text-slate-800">
                  Koi product nahi mila
                </p>
                <p className="text-sm text-slate-500">
                  Dusri category ya search try karo
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((p) => (
                  <ProductCard key={p.id} p={p} />
                ))}
              </div>
            )}

            {/* Infinite scroll: yahan pahunchte hi agle products aate hain */}
            <div ref={sentinelRef} className="h-10" />
            {loadingMore && (
              <p className="py-3 text-center text-sm text-slate-500">
                Loading more...
              </p>
            )}
            {!loading && products.length > 0 && page >= pages && (
              <p className="py-3 text-center text-xs text-slate-400">
                Aap sab {total} products dekh chuke hain
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
