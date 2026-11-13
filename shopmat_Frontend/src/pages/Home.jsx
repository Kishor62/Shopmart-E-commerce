import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Headphones, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import { api } from "../api";
import useCategories from "../hooks/useCategories";
import useHomeContent from "../hooks/useHomeContent";
import BannerSlider from "../components/BannerSlider";
import FeatureCards from "../components/FeatureCards";
import ProductCard from "../components/ProductCard";
import { Skeleton } from "../components/Skeleton";

const CAT_STYLE = [
  "bg-rose-50", "bg-sky-50", "bg-amber-50", "bg-emerald-50",
  "bg-violet-50", "bg-orange-50", "bg-teal-50", "bg-pink-50",
];

const TRUST = [
  { Icon: Truck, title: "Free Delivery", sub: "On orders above ₹499" },
  { Icon: RotateCcw, title: "Easy Returns", sub: "7 days return policy" },
  { Icon: ShieldCheck, title: "Secure Payment", sub: "UPI, Cards, COD" },
  { Icon: Headphones, title: "24x7 Support", sub: "We are here to help" },
];

function SectionHead({ title, sub, to }) {
  return (
    <div className="mb-3 flex items-end justify-between">
      <div>
        <h2 className="text-lg font-bold text-slate-900 sm:text-xl">{title}</h2>
        {sub && <p className="text-sm text-slate-500">{sub}</p>}
      </div>
      {to && (
        <Link to={to} className="flex items-center gap-1 text-sm font-semibold text-blue-600 hover:underline">
          View all <ArrowRight size={16} />
        </Link>
      )}
    </div>
  );
}

// Mobile par side-scroll, desktop par grid
function ProductRow({ products, loading }) {
  return (
    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5 [&::-webkit-scrollbar]:hidden">
      {loading
        ? [...Array(5)].map((_, i) => <Skeleton key={i} className="h-64 w-40 shrink-0 sm:w-auto" />)
        : products.slice(0, 5).map((p) => <ProductCard key={p.id} p={p} className="w-40 shrink-0 sm:w-auto" />)}
    </div>
  );
}

// Ek section ka data laata hai: /products?sort=..&category=..
function useProducts(params) {
  const [state, setState] = useState({ products: [], loading: true });
  const key = JSON.stringify(params);
  useEffect(() => {
    let alive = true;
    api
      .get("/products", { params: { limit: 10, ...params } })
      .then((r) => alive && setState({ products: r.data.products, loading: false }))
      .catch(() => alive && setState({ products: [], loading: false }));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return state;
}

export default function Home() {
  const { slides, cards, loading: contentLoading } = useHomeContent();
  const categories = useCategories();

  const deals = useProducts({ sort: "discount" });
  const trending = useProducts({ sort: "rating" });
  const fresh = useProducts({ sort: "newest" });
  const budget = useProducts({ maxPrice: 499, sort: "rating" });


  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-4 sm:py-6">
      {/* 1. Banner (admin se change hota hai) */}
      <BannerSlider slides={slides} loading={contentLoading} />

      {/* 2. Festival / feature cards */}
      <FeatureCards cards={cards} loading={contentLoading} />

      {/* 3. Shop by category */}
      <section>
        <SectionHead title="Shop by Category" to="/categories" />
        <div className="-mx-4 flex gap-4 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-4 sm:overflow-visible sm:px-0 lg:grid-cols-8 [&::-webkit-scrollbar]:hidden">
          {categories === null
            ? [...Array(8)].map((_, i) => <Skeleton key={i} className="h-24 w-20 shrink-0 sm:w-auto" />)
            : categories.map((c, i) => (
                <Link
                  key={c.slug}
                  to={`/products?category=${c.slug}`}
                  className="group w-20 shrink-0 text-center sm:w-auto"
                >
                  <div className={`mx-auto grid aspect-square w-full place-items-center rounded-2xl text-3xl transition group-hover:-translate-y-0.5 group-hover:shadow-md ${CAT_STYLE[i % CAT_STYLE.length]}`}>
                    {c.image ? <img src={c.image} alt="" className="h-3/4 w-3/4 object-contain" /> : c.icon || "🛍️"}
                  </div>
                  <p className="mt-1.5 line-clamp-1 text-xs font-semibold text-slate-700">{c.name}</p>
                </Link>
              ))}
        </div>
      </section>

      {/* 4. Top deals */}
      <section className="rounded-3xl bg-gradient-to-r from-rose-500 to-orange-400 p-4 sm:p-6">
        <div className="mb-3 flex items-end justify-between text-white">
          <div>
            <h2 className="text-lg font-bold sm:text-xl">🔥 Top Deals</h2>
            <p className="text-sm text-white/90">Sabse zyada discount wale products</p>
          </div>
          <Link to="/products?sort=discount" className="flex items-center gap-1 text-sm font-semibold hover:underline">
            View all <ArrowRight size={16} />
          </Link>
        </div>
        <ProductRow products={deals.products} loading={deals.loading} />
      </section>

      {/* 5. Trending */}
      <section>
        <SectionHead title="Trending Now" sub="Customers ke favourite" to="/products?sort=rating" />
        <ProductRow products={trending.products} loading={trending.loading} />
      </section>

      {/* 6. Under 499 */}
      <section>
        <div className="mb-3 flex items-center justify-between rounded-2xl bg-slate-900 px-5 py-4 text-white">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-amber-300">Budget store</p>
            <h2 className="text-xl font-extrabold sm:text-2xl">Everything under ₹499</h2>
          </div>
          <Link to="/products?maxPrice=499" className="rounded-full bg-white px-4 py-2 text-sm font-bold text-slate-900">
            Shop now
          </Link>
        </div>
        <ProductRow products={budget.products} loading={budget.loading} />
      </section>

      {/* 7. New arrivals */}
      <section>
        <SectionHead title="New Arrivals" sub="Abhi abhi aaye" to="/products?sort=newest" />
        <ProductRow products={fresh.products} loading={fresh.loading} />
      </section>

      {/* 8. Trust badges */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {TRUST.map(({ Icon, title, sub }) => (
          <div key={title} className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <Icon size={22} />
            </span>
            <div>
              <p className="text-sm font-bold text-slate-900">{title}</p>
              <p className="text-xs text-slate-500">{sub}</p>
            </div>
          </div>
        ))}
      </section>
    </div>
  );
}
