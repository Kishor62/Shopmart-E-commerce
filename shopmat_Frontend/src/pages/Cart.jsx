import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronDown, ChevronRight, Heart, ShoppingBag, X } from "lucide-react";

import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import { inr } from "../lib/cartMath";

import CheckoutHeader from "../components/checkout/CheckoutHeader";
import PriceDetails from "../components/checkout/PriceDetails";
import BottomBar from "../components/checkout/BottomBar";
import PincodeBar from "../components/PincodeBar";

export default function Cart() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const { items = [], totals, updateQuantity, removeFromCart } = useCart();

  const safeTotals = totals || {
    lines: 0,
    orderTotal: 0,
    subtotal: 0,
    totalItems: 0,
  };

  const [wishIds, setWishIds] = useState(new Set());
  const [busyId, setBusyId] = useState(null);
  const [msg, setMsg] = useState("");

  // Show message
  const showMessage = (message) => {
    setMsg(message);

    setTimeout(() => {
      setMsg("");
    }, 2000);
  };

  // Load wishlist
  useEffect(() => {
    if (!user) {
      setWishIds(new Set());
      return;
    }

    let active = true;

    api
      .get("/wishlist")
      .then((res) => {
        if (!active) return;

        const products = res.data?.products || [];

        setWishIds(new Set(products.map((p) => String(p.id))));
      })
      .catch((error) => {
        console.error("Wishlist error:", error);
      });

    return () => {
      active = false;
    };
  }, [user]);

  // Remove product from cart
  const handleRemove = async (id) => {
    if (busyId !== null) return;

    try {
      setBusyId(id);

      await removeFromCart(id);

      showMessage("Product removed successfully");
    } catch (error) {
      console.error("Remove cart error:", error);

      showMessage(error.message || "Unable to remove product");
    } finally {
      setBusyId(null);
    }
  };

  // Check unavailable products
  const hasUnavailable = items.some((item) => item.unavailable);

  const canContinue = safeTotals.lines > 0 && !hasUnavailable;

  // Continue checkout
  const goNext = () => {
    if (!canContinue) return;

    if (!user) {
      navigate("/login", {
        state: {
          from: {
            pathname: "/checkout",
          },
        },
      });

      return;
    }

    navigate("/checkout");
  };

  // Move product to wishlist
  const moveToWishlist = async (item) => {
    if (!user) {
      navigate("/login", {
        state: {
          from: {
            pathname: "/cart",
          },
        },
      });

      return;
    }

    if (busyId !== null) return;

    try {
      setBusyId(item.id);

      const productId = String(item.id);

      // Add to wishlist if not already present
      if (!wishIds.has(productId)) {
        await api.post("/wishlist/toggle", {
          productId: item.id,
        });

        setWishIds((previous) => {
          const updated = new Set(previous);
          updated.add(productId);
          return updated;
        });
      }

      // Remove from cart after wishlist success
      await removeFromCart(item.id);

      showMessage("Moved to wishlist successfully");
    } catch (error) {
      console.error("Move to wishlist error:", error);

      showMessage(error.message || "Could not move to wishlist");
    } finally {
      setBusyId(null);
    }
  };

  // Scroll to price details
  const scrollToDetails = () => {
    document.getElementById("price-details")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Empty cart
  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100">
        <CheckoutHeader title="Cart" step={1} onBack={() => navigate(-1)} />

        <div className="mx-auto flex max-w-md flex-col items-center px-6 py-20 text-center">
          <div className="mb-5 grid h-24 w-24 place-items-center rounded-full bg-blue-50 text-blue-600">
            <ShoppingBag size={44} />
          </div>

          <h2 className="text-xl font-bold text-slate-900">
            Your cart is empty
          </h2>

          <p className="mt-1 text-slate-500">
            Add something you like and it will show up here.
          </p>

          <Link
            to="/products"
            className="mt-6 rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Start shopping
          </Link>
        </div>

        {msg && (
          <div className="fixed bottom-8 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
            {msg}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 pb-36 lg:pb-10">
      <CheckoutHeader title="Cart" step={1} onBack={() => navigate(-1)} />

      <div className="mx-auto max-w-5xl lg:grid lg:grid-cols-[1fr_380px] lg:items-start lg:gap-5 lg:px-4 lg:py-5">
        <div className="space-y-2.5">
          <PincodeBar />

          {/* Cart Items */}
          {items.map((item) => {
            const price = Number(item.price || 0);
            const mrp = Number(item.mrp || 0);
            const stock = Number(item.stock || 0);

            const off =
              mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

            const max = Math.min(10, stock > 0 ? stock : 10);

            const isBusy = busyId === item.id;

            return (
              <article
                key={item.id}
                className="overflow-hidden bg-white sm:rounded-2xl"
              >
                <div className="flex gap-4 p-4">
                  {/* Product Image */}
                  <Link
                    to={`/product/${item.id}`}
                    className="h-28 w-28 shrink-0 overflow-hidden rounded-xl border border-slate-100 bg-slate-50"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className={`h-full w-full object-contain ${
                        item.unavailable ? "opacity-40" : ""
                      }`}
                    />
                  </Link>

                  {/* Product Details */}
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/product/${item.id}`}
                      className="line-clamp-2 text-[15px] text-slate-800"
                    >
                      {item.name}
                    </Link>

                    {/* Price */}
                    <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2">
                      <span className="text-xl font-bold text-slate-900">
                        {inr(price)}
                      </span>

                      {off > 0 && (
                        <>
                          <span className="text-sm text-slate-400 line-through">
                            {inr(mrp)}
                          </span>

                          <span className="text-sm font-medium text-emerald-600">
                            {off}% Off
                          </span>
                        </>
                      )}
                    </p>

                    {/* Stock / Quantity */}
                    {item.unavailable ? (
                      <p className="mt-2 text-sm font-semibold text-red-600">
                        Out of stock / no longer available
                      </p>
                    ) : (
                      <div className="mt-3 flex items-center gap-2">
                        <label className="relative">
                          <span className="sr-only">Quantity</span>

                          <select
                            value={item.quantity}
                            disabled={isBusy}
                            onChange={(e) =>
                              updateQuantity(item.id, e.target.value)
                            }
                            className="h-10 appearance-none rounded-lg border border-slate-200 bg-slate-50 pl-3 pr-8 text-[15px] text-slate-700 outline-none focus:border-blue-500 disabled:opacity-50"
                          >
                            {Array.from({ length: max }, (_, n) => n + 1).map(
                              (n) => (
                                <option key={n} value={n}>
                                  Qty: {n}
                                </option>
                              ),
                            )}
                          </select>

                          <ChevronDown
                            size={16}
                            className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-500"
                          />
                        </label>

                        {stock > 0 && stock <= 5 && (
                          <span className="text-xs font-semibold text-amber-600">
                            Only {stock} left
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 divide-x divide-slate-200 border-t border-slate-200 text-[15px] text-slate-800">
                  {/* Wishlist */}
                  <button
                    onClick={() => moveToWishlist(item)}
                    disabled={busyId !== null}
                    className="flex items-center justify-center gap-2 py-3.5 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Heart size={20} />
                    Move to Wishlist
                  </button>

                  {/* Remove */}
                  <button
                    onClick={() => handleRemove(item.id)}
                    disabled={busyId !== null}
                    className="flex items-center justify-center gap-2 py-3.5 text-red-600 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <X size={20} />

                    {isBusy ? "Removing..." : "Remove"}
                  </button>
                </div>
              </article>
            );
          })}

          {/* Wishlist Link */}
          <Link
            to="/wishlist"
            className="flex items-center gap-3 bg-white px-4 py-4 sm:rounded-2xl"
          >
            <Heart size={26} />

            <span className="flex-1 text-lg font-semibold text-slate-900">
              Wishlist
            </span>

            <ChevronRight size={22} className="text-slate-500" />
          </Link>
        </div>

        {/* Price Details */}
        <div className="mt-2.5 space-y-3 lg:sticky lg:top-20 lg:mt-0">
          <PriceDetails totals={safeTotals} id="price-details" />

          <div className="hidden lg:block">
            <button
              onClick={goNext}
              disabled={!canContinue}
              className="h-12 w-full rounded-xl bg-blue-600 text-base font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              Continue
            </button>

            {hasUnavailable && (
              <p className="mt-2 text-center text-sm text-red-600">
                Remove unavailable items to continue
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Bottom Bar */}
      <BottomBar
        amount={inr(safeTotals.orderTotal)}
        buttonText="Continue"
        onClick={goNext}
        disabled={!canContinue}
        onViewDetails={scrollToDetails}
        note={hasUnavailable ? "Remove unavailable items to continue" : ""}
      />

      {/* Toast Message */}
      {msg && (
        <div className="fixed bottom-28 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {msg}
        </div>
      )}
    </div>
  );
}
