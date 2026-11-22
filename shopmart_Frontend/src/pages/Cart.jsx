import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronRight, Heart, ShoppingBag, X } from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useDispatch } from "react-redux";
import { api } from "../api";
import { addWish } from "../redux/slices/wishlistSlice";
import { inr } from "../lib/cartMath";
import CheckoutHeader from "../components/checkout/CheckoutHeader";
import PriceDetails from "../components/checkout/PriceDetails";
import BottomBar from "../components/checkout/BottomBar";
import PincodeBar from "../components/PincodeBar";

// STEP 1/3: Cart
export default function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const dispatch = useDispatch();
  const { items, totals, updateQuantity, removeFromCart, refreshCart } = useCart();

  const [wishIds, setWishIds] = useState(new Set());
  const [busyId, setBusyId] = useState(null);
  const [msg, setMsg] = useState("");

  // Cart kholte hi latest price/stock
  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  // Kaun se products pehle se wishlist mein hain
  useEffect(() => {
    if (!user) return;
    api
      .get("/wishlist")
      .then((res) => setWishIds(new Set(res.data.products.map((p) => p.id))))
      .catch(() => {});
  }, [user]);

  const hasUnavailable = items.some((i) => i.unavailable);
  const canContinue = totals.lines > 0 && !hasUnavailable;

  const goNext = () => {
    if (!canContinue) return;
    if (!user) return navigate("/login", { state: { from: { pathname: "/checkout" } } });
    navigate("/checkout");
  };

  const moveToWishlist = async (item) => {
    if (!user) return navigate("/login", { state: { from: { pathname: "/cart" } } });
    setBusyId(item.id);
    try {
      if (!wishIds.has(item.id)) {
        await api.post("/wishlist/toggle", { productId: item.id }); // toggle: abhi wishlist mein nahi hai to add hoga
        setWishIds((s) => new Set(s).add(item.id));
        dispatch(addWish(item.id));
      }
      removeFromCart(item.id);
      setMsg("Moved to wishlist");
      setTimeout(() => setMsg(""), 1800);
    } catch {
      setMsg("Could not move to wishlist");
      setTimeout(() => setMsg(""), 1800);
    } finally {
      setBusyId(null);
    }
  };

  const scrollToDetails = () =>
    document.getElementById("price-details")?.scrollIntoView({ behavior: "smooth", block: "start" });

  // ---------- Empty cart ----------
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100">
        <CheckoutHeader title="Cart" step={1} onBack={() => navigate(-1)} />
        <div className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
          <div className="mb-5 grid h-24 w-24 place-items-center rounded-full bg-blue-50 text-blue-600">
            <ShoppingBag size={44} />
          </div>
          <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
          <p className="mt-1 text-slate-500">Add something you like and it will show up here.</p>
          <Link to="/products" className="mt-6 rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white">
            Start shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-36 lg:pb-10">
      <CheckoutHeader title="Cart" step={1} onBack={() => navigate(-1)} />

      <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[1fr_380px] lg:items-start lg:gap-5 lg:px-4 lg:py-5">
        <div className="space-y-2.5">
          <PincodeBar />

          {/* Cart items */}
          {items.map((item) => {
            const off = item.mrp > item.price ? Math.round(((item.mrp - item.price) / item.mrp) * 100) : 0;
            const max = Math.min(10, item.stock > 0 ? item.stock : 10);
            return (
              <article key={item.id} className="overflow-hidden bg-white sm:rounded-2xl">
                <div className="flex gap-4 p-4">
                  <Link to={`/product/${item.id}`} className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50">
                    <img src={item.image} alt={item.name} className={`h-full w-full object-contain ${item.unavailable ? "opacity-40" : ""}`} />
                  </Link>

                  <div className="min-w-0 flex-1">
                    <Link to={`/product/${item.id}`} className="line-clamp-2 text-[15px] text-slate-800">
                      {item.name}
                    </Link>

                    <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                      <span className="text-xl font-bold text-slate-900">{inr(item.price)}</span>
                      {off > 0 && (
                        <>
                          <span className="text-sm text-slate-400 line-through">{inr(item.mrp)}</span>
                          <span className="text-sm font-medium text-emerald-600">{off}% Off</span>
                        </>
                      )}
                    </p>

                    {item.unavailable ? (
                      <p className="mt-2 text-sm font-semibold text-red-600">Out of stock / no longer available</p>
                    ) : (
                      <div className="mt-3 flex items-center gap-2">
                        <label className="relative">
                          <span className="sr-only">Quantity</span>
                          <select
                            value={item.quantity}
                            onChange={(e) => updateQuantity(item.id, e.target.value)}
                            className="h-10 appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-8 text-[15px] text-slate-700 outline-none focus:border-blue-500"
                          >
                            {Array.from({ length: max }, (_, n) => n + 1).map((n) => (
                              <option key={n} value={n}>
                                Qty: {n}
                              </option>
                            ))}
                          </select>
                          <ChevronDown size={16} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500" />
                        </label>
                        {item.stock > 0 && item.stock <= 5 && (
                          <span className="text-xs font-semibold text-amber-600">Only {item.stock} left</span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 text-[15px] text-slate-800">
                  <button
                    onClick={() => moveToWishlist(item)}
                    disabled={busyId === item.id}
                    className="flex items-center justify-center gap-2 py-3.5 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <Heart size={20} /> Move to Wishlist
                  </button>
                  <button onClick={() => removeFromCart(item.id)} className="flex items-center justify-center gap-2 py-3.5 hover:bg-slate-50">
                    <X size={20} /> Remove
                  </button>
                </div>
              </article>
            );
          })}

          <Link to="/wishlist" className="flex items-center gap-3 bg-white px-4 py-4 sm:rounded-2xl">
            <Heart size={26} />
            <span className="flex-1 text-lg font-semibold text-slate-900">Wishlist</span>
            <ChevronRight size={22} className="text-slate-500" />
          </Link>
        </div>

        {/* Price box: mobile par list ke neeche, desktop par side mein chipka hua */}
        <div className="mt-2.5 space-y-3 lg:sticky lg:top-20 lg:mt-0">
          <PriceDetails totals={totals} id="price-details" />

          <div className="hidden lg:block">
            <button
              onClick={goNext}
              disabled={!canContinue}
              className="h-12 w-full rounded-xl bg-blue-600 text-base font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Continue
            </button>
            {hasUnavailable && (
              <p className="mt-2 text-center text-sm text-red-600">Remove unavailable items to continue</p>
            )}
          </div>
        </div>
      </div>

      <BottomBar
        amount={inr(totals.orderTotal)}
        buttonText="Continue"
        onClick={goNext}
        disabled={!canContinue}
        onViewDetails={scrollToDetails}
        note={hasUnavailable ? "Remove unavailable items to continue" : ""}
      />

      {msg && (
        <div className="fixed bottom-28 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {msg}
        </div>
      )}
    </div>
  );
}
