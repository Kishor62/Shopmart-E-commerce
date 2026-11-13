import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../api";
import { ProductDetailSkeleton } from "../components/Skeleton";
import {
  ArrowLeft,
  Search,
  Heart,
  ShoppingCart,
  Share2,
  MapPin,
  ChevronRight,
  ChevronDown,
  Star,
  Minus,
  Plus,
  Truck,
  Wallet,
  ShieldCheck,
  RotateCcw,
  Store,
  Copy,
  Check,
} from "lucide-react";

const FREE_SHIPPING_ABOVE = 499; // backend .env ke FREE_SHIPPING_ABOVE jaisa hi rakho
const MAX_QTY = 10;
const PIN_KEY = "shopmart_pincode";

const inr = (n) => `₹${Math.round(n).toLocaleString("en-IN")}`;
const titleCase = (s = "") =>
  s.replace(/[-_]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

// Rating badge ka rang: 3.5+ hara, usse kam peela
const badgeColor = (r) => (r >= 3.5 ? "bg-emerald-600" : "bg-amber-500");

const LEVELS = [
  { star: 5, label: "Very Good", bar: "bg-emerald-600" },
  { star: 4, label: "Good", bar: "bg-emerald-400" },
  { star: 3, label: "Ok-Ok", bar: "bg-yellow-400" },
  { star: 2, label: "Bad", bar: "bg-orange-500" },
  { star: 1, label: "Very Bad", bar: "bg-red-600" },
];

function postedAgo(date) {
  const days = Math.floor((Date.now() - new Date(date).getTime()) / 86400000);
  if (days <= 0) return "Posted today";
  if (days === 1) return "Posted yesterday";
  if (days < 30) return `Posted ${days} days ago`;
  return `Posted on ${new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}`;
}

function RatingBadge({ value, count, className = "" }) {
  return (
    <span className={`inline-flex items-center gap-1.5 ${className}`}>
      <span
        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-sm font-bold text-white ${badgeColor(value)}`}
      >
        {Number(value).toFixed(1)} <Star size={12} className="fill-white" />
      </span>
      {count !== undefined && (
        <span className="text-sm text-slate-500">
          ({count.toLocaleString("en-IN")})
        </span>
      )}
    </span>
  );
}

const Card = ({ children, className = "" }) => (
  <section className={`rounded-2xl bg-white p-4 shadow-sm sm:p-5 ${className}`}>
    {children}
  </section>
);

// ---------------- Image gallery: swipe + dots (+ thumbnails on desktop) ----------------
function Gallery({ images, title, discount }) {
  const ref = useRef(null);
  const [index, setIndex] = useState(0);

  const onScroll = () => {
    const el = ref.current;
    if (el) setIndex(Math.round(el.scrollLeft / el.clientWidth));
  };
  const goTo = (i) =>
    ref.current?.scrollTo({
      left: i * ref.current.clientWidth,
      behavior: "smooth",
    });

  return (
    <div>
      <div className="relative overflow-hidden rounded-2xl bg-white shadow-sm">
        <div
          ref={ref}
          onScroll={onScroll}
          className="flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {images.map((src, i) => (
            <div
              key={src + i}
              className="aspect-square w-full shrink-0 snap-center"
            >
              <img
                src={src}
                alt={`${title} ${i + 1}`}
                loading={i === 0 ? "eager" : "lazy"}
                className="h-full w-full object-contain p-4"
              />
            </div>
          ))}
        </div>

        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-emerald-600 px-2 py-1 text-xs font-bold text-white">
            {Math.round(discount)}% OFF
          </span>
        )}

        {images.length > 1 && (
          <div className="flex justify-center gap-1.5 pb-3">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                aria-label={`Image ${i + 1}`}
                className={`h-1 w-8 rounded-full transition-colors ${i === index ? "bg-blue-600" : "bg-slate-200"}`}
              />
            ))}
          </div>
        )}
      </div>

      {images.length > 1 && (
        <div className="mt-3 hidden gap-2 lg:flex">
          {images.map((src, i) => (
            <button
              key={src + i}
              onClick={() => goTo(i)}
              aria-label={`Show image ${i + 1}`}
              className={`h-16 w-16 overflow-hidden rounded-lg border-2 bg-white ${i === index ? "border-blue-600" : "border-transparent"}`}
            >
              <img src={src} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ---------------- Delivery pincode bar ----------------
function PincodeBar() {
  const [pin, setPin] = useState(() => {
    try {
      return localStorage.getItem(PIN_KEY) || "";
    } catch {
      return "";
    }
  });
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState("");
  const [err, setErr] = useState("");

  const save = (e) => {
    e.preventDefault();
    if (!/^\d{6}$/.test(value)) return setErr("Enter a valid 6 digit pincode");
    setPin(value);
    try {
      localStorage.setItem(PIN_KEY, value);
    } catch {
      /* private mode: just keep it in memory */
    }
    setEditing(false);
    setErr("");
  };

  if (editing) {
    return (
      <form
        onSubmit={save}
        className="flex flex-wrap items-center gap-2 rounded-2xl bg-blue-50 px-4 py-3"
      >
        <MapPin size={18} className="text-blue-600" />
        <input
          autoFocus
          inputMode="numeric"
          maxLength={6}
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/\D/g, ""))}
          placeholder="Enter pincode"
          className="h-9 w-36 rounded-lg border border-slate-300 px-3 text-sm outline-none focus:border-blue-500"
        />
        <button className="h-9 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white">
          Apply
        </button>
        <button
          type="button"
          onClick={() => setEditing(false)}
          className="text-sm text-slate-500"
        >
          Cancel
        </button>
        {err && <p className="w-full text-xs text-red-600">{err}</p>}
      </form>
    );
  }

  return (
    <button
      onClick={() => {
        setValue(pin);
        setEditing(true);
      }}
      className="flex w-full items-center gap-3 rounded-2xl bg-blue-50 px-4 py-3 text-left"
    >
      <MapPin size={20} className="shrink-0 text-blue-600" />
      <span className="flex-1 text-[15px] font-semibold text-slate-800">
        {pin ? (
          <>
            Delivering to <b>{pin}</b>
          </>
        ) : (
          "Enter pincode to check delivery"
        )}
      </span>
      <ChevronRight size={18} className="text-slate-500" />
    </button>
  );
}

// ---------------- Reviews ----------------
function Reviews({ productId, product, onChanged }) {
  const { user } = useAuth();
  const location = useLocation();
  const [summary, setSummary] = useState(null);
  const [list, setList] = useState([]);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState("");
  const [posting, setPosting] = useState(false);
  const [msg, setMsg] = useState("");

  const load = useCallback(
    async (p = 1) => {
      const res = await api.get(`/products/${productId}/reviews`, {
        params: { page: p, limit: 5 },
      });
      setSummary(res.data.summary);
      setPages(res.data.pages);
      setPage(p);
      setList((old) =>
        p === 1 ? res.data.reviews : [...old, ...res.data.reviews],
      );
    },
    [productId],
  );

  useEffect(() => {
    load(1).catch(() => {});
  }, [load]);

  const submit = async (e) => {
    e.preventDefault();
    if (!stars) return setMsg("Please select a star rating");
    setPosting(true);
    setMsg("");
    try {
      await api.post(`/products/${productId}/reviews`, {
        rating: stars,
        comment,
      });
      setComment("");
      setStars(0);
      setMsg("Thanks! Your review has been saved.");
      await load(1);
      onChanged?.(); // product ki rating bhi refresh ho
    } catch (err) {
      setMsg(err.response?.data?.message || "Could not post review");
    } finally {
      setPosting(false);
    }
  };

  const hasReviews = summary && summary.count > 0;
  const avg = hasReviews ? summary.average : product.rating || 0;
  const ratingCount = hasReviews ? summary.count : product.ratingCount || 0;
  const maxBar = hasReviews
    ? Math.max(...Object.values(summary.distribution), 1)
    : 1;

  return (
    <Card>
      <h2 className="mb-4 text-lg font-bold text-slate-900">
        Customer Ratings &amp; Reviews
      </h2>

      <div className="flex flex-col gap-6 sm:flex-row sm:items-center">
        {/* Average box */}
        <div className="w-full shrink-0 overflow-hidden rounded-xl border border-slate-200 sm:w-48">
          <div
            className={`flex items-center justify-center gap-2 py-3 text-white ${badgeColor(avg)}`}
          >
            <span className="text-4xl font-black">
              {Number(avg).toFixed(1)}
            </span>
            <Star size={26} className="fill-white" />
          </div>
          <p className="py-2 text-center text-sm text-slate-500">
            {ratingCount.toLocaleString("en-IN")} ratings
            {hasReviews && (
              <>
                <br />
                {summary.reviewsCount} reviews
              </>
            )}
          </p>
        </div>

        {/* Bars */}
        {hasReviews && (
          <div className="flex-1 space-y-2">
            {LEVELS.map((l) => (
              <div key={l.star} className="flex items-center gap-3 text-sm">
                <span className="w-20 text-slate-700">{l.label}</span>
                <div className="h-1.5 flex-1 rounded-full bg-slate-100">
                  <div
                    className={`h-1.5 rounded-full ${l.bar}`}
                    style={{
                      width: `${(summary.distribution[l.star] / maxBar) * 100}%`,
                    }}
                  />
                </div>
                <span className="w-8 text-right text-slate-500">
                  {summary.distribution[l.star]}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Write a review */}
      <div className="mt-6 rounded-xl bg-slate-50 p-4">
        {user ? (
          <form onSubmit={submit}>
            <p className="mb-2 text-sm font-semibold text-slate-800">
              Rate this product
            </p>
            <div className="mb-3 flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setStars(n)}
                  aria-label={`${n} star`}
                >
                  <Star
                    size={28}
                    className={
                      n <= stars
                        ? "fill-yellow-400 text-yellow-400"
                        : "text-slate-300"
                    }
                  />
                </button>
              ))}
            </div>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Write your review (optional)"
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-blue-500"
            />
            <div className="mt-2 flex items-center gap-3">
              <button
                disabled={posting}
                className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-bold text-white disabled:opacity-60"
              >
                {posting ? "Saving..." : "Submit review"}
              </button>
              {msg && <span className="text-sm text-slate-600">{msg}</span>}
            </div>
          </form>
        ) : (
          <p className="text-sm text-slate-600">
            <Link
              to="/login"
              state={{ from: location }}
              className="font-bold text-blue-600"
            >
              Login
            </Link>{" "}
            to rate and review this product.
          </p>
        )}
      </div>

      {/* Review list */}
      <div className="mt-2 divide-y divide-slate-100">
        {summary && list.length === 0 && (
          <p className="py-6 text-center text-sm text-slate-500">
            No reviews yet. Be the first to review!
          </p>
        )}
        {list.map((r) => (
          <div key={r.id} className="py-4">
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold text-white ${badgeColor(r.rating)}`}
              >
                {r.rating} <Star size={12} className="fill-white" />
              </span>
              <span className="font-semibold text-slate-800">
                {LEVELS.find((l) => l.star === r.rating)?.label}
              </span>
              <span className="text-sm text-slate-400">
                • {postedAgo(r.createdAt)}
              </span>
            </div>
            {r.comment && <p className="mt-2 text-slate-700">{r.comment}</p>}
            <p className="mt-1 text-sm text-slate-500">~{r.userName}</p>
          </div>
        ))}
      </div>

      {page < pages && (
        <button
          disabled={loadingMore}
          onClick={async () => {
            setLoadingMore(true);
            try {
              await load(page + 1);
            } finally {
              setLoadingMore(false);
            }
          }}
          className="mt-2 w-full rounded-xl border border-slate-200 py-2.5 text-sm font-bold text-blue-600"
        >
          {loadingMore ? "Loading..." : "View more reviews"}
        </button>
      )}
    </Card>
  );
}

// ---------------- Page ----------------
export default function ProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart, totalItems = 0 } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(true);
  const [toast, setToast] = useState("");
  const [copied, setCopied] = useState(false);

  const fetchProduct = useCallback(
    (signal) =>
      api.get(`/products/${id}`, { signal }).then((res) => {
        setProduct(res.data.product);
        setRelated(res.data.related || []);
      }),
    [id],
  );

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setQuantity(1);

    fetchProduct(controller.signal)
      .catch((err) => {
        if (err.name === "CanceledError") return;
        setError(err.response?.data?.message || "Product not found");
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [fetchProduct]);

  // Is product ko wishlist kiya hai ya nahi (sirf logged-in user ke liye)
  useEffect(() => {
    setWishlisted(false);
    if (!user) return;
    api
      .get("/wishlist")
      .then((res) => setWishlisted(res.data.products.some((p) => p.id === id)))
      .catch(() => {});
  }, [user, id]);

  const flash = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 1800);
  };

  if (loading) return <ProductDetailSkeleton />;

  if (error || !product) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <p className="mb-4 text-lg font-medium text-red-500">
            {error || "Product not found"}
          </p>
          <button
            onClick={() => navigate(-1)}
            className="rounded-xl bg-blue-500 px-6 py-2.5 font-medium text-white"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  // ---------- Derived values ----------
  const images = product.images?.length
    ? product.images
    : [product.thumbnail].filter(Boolean);
  const discount = product.discountPercentage || 0;
  const finalPrice =
    product.finalPrice ??
    Math.round(product.price * (1 - discount / 100) * 100) / 100;
  const stock = product.stock ?? 0;
  const outOfStock = stock <= 0;
  const maxQty = Math.min(stock, MAX_QTY);
  const freeDelivery = finalPrice * quantity >= FREE_SHIPPING_ABOVE;
  // specs array ya object (key: value) dono chalega
  const rawSpecs = product.specs;
  const specs = Array.isArray(rawSpecs)
    ? rawSpecs.filter((s) => s && s.label)
    : rawSpecs && typeof rawSpecs === "object"
      ? Object.entries(rawSpecs).map(([label, value]) => ({
          label,
          value: String(value),
        }))
      : [];
  const highlights = specs.slice(0, 6);
  const detailRows = [
    ["Brand", product.brand],
    ["Category", titleCase(product.category)],
    ["Availability", outOfStock ? "Out of stock" : `${stock} in stock`],
    ["Delivery", "Free above ₹499"],
    ...specs.slice(6).map((s) => [s.label, s.value]),
  ].filter(([, v]) => v);

  const handleAddToCart = () => {
    addToCart({
      id: product.id,
      name: product.title,
      price: finalPrice, // backend ka price rupees mein hai, conversion nahi
      image: product.thumbnail || images[0],
      mrp: product.price,
      stock: product.stock,
      quantity,
    });
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };

  const buyNow = () => {
    handleAddToCart();
    navigate("/cart");
  };

  const toggleWishlist = async () => {
    if (!user) return navigate("/login", { state: { from: location } });
    try {
      const res = await api.post("/wishlist/toggle", { productId: product.id });
      setWishlisted(res.data.wishlisted);
      flash(
        res.data.wishlisted ? "Added to wishlist" : "Removed from wishlist",
      );
    } catch {
      flash("Could not update wishlist");
    }
  };

  const share = async () => {
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.title, url });
      else {
        await navigator.clipboard.writeText(url);
        flash("Link copied");
      }
    } catch {
      /* user cancelled */
    }
  };

  const copyHighlights = async () => {
    try {
      await navigator.clipboard.writeText(
        highlights.map((s) => `${s.label}: ${s.value}`).join("\n"),
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* clipboard blocked */
    }
  };

  const ActionButtons = ({ className = "" }) => (
    <div className={`flex gap-3 ${className}`}>
      <button
        onClick={handleAddToCart}
        disabled={outOfStock}
        className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-blue-600 font-bold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:border-slate-300 disabled:text-slate-400"
      >
        <ShoppingCart size={18} />
        {added ? "Added ✓" : "Add to Cart"}
      </button>
      <button
        onClick={buyNow}
        disabled={outOfStock}
        className="h-12 flex-1 rounded-xl bg-blue-600 font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
      >
        {outOfStock ? "Out of stock" : "Buy Now"}
      </button>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 pb-28 lg:pb-10">
      {/* Mobile top bar */}
      <div className="sticky top-0 z-40 flex items-center justify-between bg-white px-4 py-3 shadow-sm lg:hidden">
        <button
          onClick={() => navigate(-1)}
          aria-label="Go back"
          className="grid h-10 w-10 place-items-center rounded-full"
        >
          <ArrowLeft size={22} />
        </button>
        <div className="flex items-center gap-4">
          <Link to="/products" aria-label="Search">
            <Search size={22} />
          </Link>
          <Link to="/wishlist" aria-label="Wishlist">
            <Heart size={22} />
          </Link>
          <Link to="/cart" aria-label="Cart" className="relative">
            <ShoppingCart size={22} />
            {totalItems > 0 && (
              <span className="absolute -right-2 -top-2 grid h-4 min-w-4 place-items-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white">
                {totalItems}
              </span>
            )}
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-3 px-3 py-3 sm:px-4 sm:py-5">
        {/* Breadcrumb (desktop) */}
        <nav className="hidden text-sm text-slate-500 lg:block">
          <Link to="/" className="hover:text-blue-600">
            Home
          </Link>{" "}
          /{" "}
          <Link
            to={`/products?category=${product.category}`}
            className="hover:text-blue-600"
          >
            {titleCase(product.category)}
          </Link>{" "}
          / <span className="text-slate-800">{product.title}</span>
        </nav>

        <PincodeBar />

        <div className="grid gap-3 lg:grid-cols-2 lg:gap-6">
          {/* LEFT: images */}
          <div className="lg:sticky lg:top-28 lg:self-start">
            <Gallery
              key={product.id}
              images={images}
              title={product.title}
              discount={discount}
            />
          </div>

          {/* RIGHT: info */}
          <div className="space-y-3">
            <Card>
              <div className="flex items-start gap-3">
                <h1 className="flex-1 text-lg font-medium leading-snug text-slate-800 sm:text-xl">
                  {product.title}
                </h1>
                <button
                  onClick={toggleWishlist}
                  className="flex shrink-0 flex-col items-center gap-0.5 text-xs text-slate-600"
                >
                  <Heart
                    size={26}
                    className={wishlisted ? "fill-red-500 text-red-500" : ""}
                  />
                  Wishlist
                </button>
                <button
                  onClick={share}
                  className="flex shrink-0 flex-col items-center gap-0.5 text-xs text-slate-600"
                >
                  <Share2 size={26} />
                  Share
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="text-3xl font-black text-slate-900">
                  {inr(finalPrice)}
                </span>
                {discount > 0 && (
                  <>
                    <span className="text-lg text-slate-400 line-through">
                      {inr(product.price)}
                    </span>
                    <span className="text-lg font-semibold text-emerald-600">
                      {Math.round(discount)}% off
                    </span>
                  </>
                )}
              </div>
              <p className="mt-0.5 text-sm text-slate-500">
                Inclusive of all taxes
              </p>

              {(product.rating > 0 || product.ratingCount > 0) && (
                <RatingBadge
                  value={product.rating || 0}
                  count={product.ratingCount || 0}
                  className="mt-3"
                />
              )}

              <p
                className={`mt-3 text-sm font-semibold ${
                  outOfStock
                    ? "text-red-600"
                    : stock <= 10
                      ? "text-amber-600"
                      : "text-emerald-600"
                }`}
              >
                {outOfStock
                  ? "Out of stock"
                  : stock <= 10
                    ? `Hurry! Only ${stock} left`
                    : "In stock"}
              </p>

              {!outOfStock && (
                <div className="mt-4 flex items-center gap-4">
                  <span className="text-sm font-medium text-slate-700">
                    Quantity
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      aria-label="Decrease quantity"
                      className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 disabled:opacity-40"
                    >
                      <Minus size={16} />
                    </button>
                    <span className="w-6 text-center text-lg font-semibold">
                      {quantity}
                    </span>
                    <button
                      onClick={() =>
                        setQuantity((q) => Math.min(maxQty, q + 1))
                      }
                      disabled={quantity >= maxQty}
                      aria-label="Increase quantity"
                      className="grid h-9 w-9 place-items-center rounded-full border border-slate-300 disabled:opacity-40"
                    >
                      <Plus size={16} />
                    </button>
                  </div>
                </div>
              )}

              {/* Desktop buttons (mobile par neeche sticky bar hai) */}
              <ActionButtons className="mt-5 hidden lg:flex" />
            </Card>

            {/* Payment / delivery info */}
            <Card className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-slate-700">
                <Wallet size={20} className="shrink-0 text-blue-600" />
                Pay online (UPI, cards) or Cash on Delivery
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-700">
                <Truck size={20} className="shrink-0 text-blue-600" />
                {freeDelivery
                  ? "Free delivery on this order"
                  : `Free delivery on orders above ${inr(FREE_SHIPPING_ABOVE)}`}
              </div>
              <div className="grid grid-cols-3 gap-2 pt-1 text-center text-xs text-slate-600">
                <div className="flex flex-col items-center gap-1">
                  <Truck size={18} className="text-blue-500" />
                  Fast Delivery
                </div>
                <div className="flex flex-col items-center gap-1">
                  <RotateCcw size={18} className="text-blue-500" />7 Days Return
                </div>
                <div className="flex flex-col items-center gap-1">
                  <ShieldCheck size={18} className="text-blue-500" />
                  Secure Payment
                </div>
              </div>
            </Card>

            {/* Seller (sirf tab jab backend mein seller set ho) */}
            {product.seller?.name && (
              <Card className="flex items-center gap-3">
                <div className="grid h-12 w-12 place-items-center rounded-full bg-blue-50 text-blue-600">
                  <Store size={22} />
                </div>
                <div className="flex-1">
                  <p className="text-xs text-slate-500">Sold by</p>
                  <p className="font-bold text-slate-900">
                    {product.seller.name}
                  </p>
                </div>
                {product.seller.rating > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full border border-emerald-600 px-2.5 py-0.5 text-sm font-bold text-emerald-700">
                    {Number(product.seller.rating).toFixed(1)}{" "}
                    <Star
                      size={12}
                      className="fill-emerald-600 text-emerald-600"
                    />
                  </span>
                )}
              </Card>
            )}

            {/* Highlights (specs) */}
            {highlights.length > 0 && (
              <Card>
                <div className="mb-3 flex items-center justify-between">
                  <h2 className="text-lg font-bold text-slate-900">
                    Product Highlights
                  </h2>
                  <button
                    onClick={copyHighlights}
                    className="flex items-center gap-1 text-sm font-bold text-blue-600"
                  >
                    {copied ? <Check size={15} /> : <Copy size={15} />}
                    {copied ? "COPIED" : "COPY"}
                  </button>
                </div>
                <dl className="grid grid-cols-2 gap-x-4 gap-y-4">
                  {highlights.map((s) => (
                    <div key={s.label}>
                      <dt className="text-sm text-slate-500">{s.label}</dt>
                      <dd className="font-medium text-slate-900">{s.value}</dd>
                    </div>
                  ))}
                </dl>
              </Card>
            )}

            {/* Additional details */}
            <Card>
              <button
                onClick={() => setDetailsOpen((o) => !o)}
                className="flex w-full items-center justify-between"
              >
                <h2 className="text-lg font-bold text-slate-900">
                  Additional Details
                </h2>
                <ChevronDown
                  size={20}
                  className={`transition-transform ${detailsOpen ? "rotate-180" : ""}`}
                />
              </button>
              {detailsOpen && (
                <dl className="mt-3 divide-y divide-slate-100">
                  {detailRows.map(([k, v]) => (
                    <div
                      key={k}
                      className="grid grid-cols-[9rem_1fr] gap-3 py-2.5 text-[15px]"
                    >
                      <dt className="text-slate-500">{k}</dt>
                      <dd className="text-slate-900">{v}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </Card>

            {/* Description */}
            {product.description && (
              <Card>
                <h2 className="mb-2 text-lg font-bold text-slate-900">
                  Product Description
                </h2>
                <p className="leading-relaxed text-slate-600">
                  {product.description}
                </p>
                {product.tags?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.tags.map((t) => (
                      <Link
                        key={t}
                        to={`/products?q=${encodeURIComponent(t)}`}
                        className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-600"
                      >
                        #{t}
                      </Link>
                    ))}
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* Similar products */}
        {related.length > 0 && (
          <Card>
            <h2 className="mb-3 text-lg font-bold text-slate-900">
              Similar Products
            </h2>
            <div className="-mx-1 flex gap-3 overflow-x-auto px-1 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {related.map((p) => {
                const price = p.finalPrice ?? p.price;
                return (
                  <Link
                    key={p.id}
                    to={`/product/${p.id}`}
                    className="w-44 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-white transition active:scale-95 sm:w-52"
                  >
                    <div className="aspect-square bg-slate-50">
                      <img
                        src={p.thumbnail}
                        alt={p.title}
                        loading="lazy"
                        className="h-full w-full object-contain p-2"
                      />
                    </div>
                    <div className="space-y-1 p-3">
                      <p className="line-clamp-2 text-sm text-slate-800">
                        {p.title}
                      </p>
                      <p className="flex flex-wrap items-baseline gap-x-2">
                        <span className="font-black text-slate-900">
                          {inr(price)}
                        </span>
                        {p.discountPercentage > 0 && (
                          <>
                            <span className="text-xs text-slate-400 line-through">
                              {inr(p.price)}
                            </span>
                            <span className="text-xs font-semibold text-emerald-600">
                              {Math.round(p.discountPercentage)}% off
                            </span>
                          </>
                        )}
                      </p>
                      {p.rating > 0 && (
                        <RatingBadge
                          value={p.rating}
                          count={p.ratingCount || 0}
                        />
                      )}
                    </div>
                  </Link>
                );
              })}
            </div>
          </Card>
        )}

        {/* Reviews */}
        <Reviews
          productId={product.id}
          product={product}
          onChanged={() => fetchProduct().catch(() => {})}
        />
      </div>

      {/* Mobile sticky bar. bottom-[72px] = aapke BottomNav ki height; kam/zyada ho to ye number badlo */}
      <div className="fixed inset-x-0 bottom-[72px] z-40 border-t border-slate-200 bg-white p-3 md:bottom-0 lg:hidden">
        <ActionButtons />
      </div>

      {toast && (
        <div className="fixed bottom-36 left-1/2 z-50 -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg md:bottom-20">
          {toast}
        </div>
      )}
    </div>
  );
}
