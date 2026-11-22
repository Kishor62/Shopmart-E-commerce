import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import { setWishlist, removeWish, clearWishlist } from "../redux/slices/wishlistSlice";
import { inr } from "../lib/cartMath";
import { Skeleton } from "../components/Skeleton";

export default function Wishlist() {
  const { user, loading: authLoading } = useAuth();
  const { addToCart } = useCart();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (authLoading) return;
    if (!user) return setLoading(false);
    api
      .get("/wishlist")
      .then((r) => {
        setProducts(r.data.products);
        dispatch(setWishlist(r.data.products.map((p) => p.id)));
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [user, authLoading, dispatch]);

  const flash = (m) => {
    setMsg(m);
    setTimeout(() => setMsg(""), 1600);
  };

  const remove = async (p) => {
    try {
      await api.post("/wishlist/toggle", { productId: p.id }); // wishlist mein hai to hat jayega
      setProducts((l) => l.filter((x) => x.id !== p.id));
      dispatch(removeWish(p.id));
    } catch {
      flash("Could not remove");
    }
  };

  const clearAll = async () => {
    try {
      await api.delete("/wishlist");
      setProducts([]);
      dispatch(clearWishlist());
    } catch {
      flash("Could not clear");
    }
  };

  const moveToCart = async (p) => {
    addToCart({
      id: p.id,
      name: p.title,
      price: p.finalPrice ?? p.price,
      mrp: p.price,
      stock: p.stock,
      image: p.thumbnail || p.images?.[0],
      quantity: 1,
    });
    await remove(p);
    flash("Moved to cart");
  };

  if (!authLoading && !user) {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center">
        <Heart size={56} className="mx-auto text-rose-400" />
        <h1 className="mt-4 text-xl font-bold">Login karo apni wishlist dekhne ke liye</h1>
        <button
          onClick={() => navigate("/login", { state: { from: { pathname: "/wishlist" } } })}
          className="mt-5 rounded-xl bg-blue-600 px-8 py-3 font-semibold text-white"
        >
          Login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-black text-slate-900">
          My Wishlist {!loading && <span className="text-base font-semibold text-slate-500">({products.length})</span>}
        </h1>
        {products.length > 0 && (
          <button onClick={clearAll} className="text-sm font-semibold text-rose-600">
            Clear all
          </button>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[...Array(4)].map((_, i) => (
            <Skeleton key={i} className="h-72" />
          ))}
        </div>
      ) : products.length === 0 ? (
        <div className="py-20 text-center">
          <Heart size={56} className="mx-auto text-slate-300" />
          <p className="mt-3 font-semibold text-slate-800">Wishlist khali hai</p>
          <Link to="/products" className="mt-4 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white">
            Products dekho
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <div key={p.id} className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              <Link to={`/product/${p.id}`} className="block aspect-square bg-slate-50">
                <img src={p.thumbnail} alt={p.title} className="h-full w-full object-contain p-3" />
              </Link>
              <div className="p-3">
                <Link to={`/product/${p.id}`} className="line-clamp-2 min-h-[2.5rem] text-[13px] text-slate-700">
                  {p.title}
                </Link>
                <p className="mt-1 font-bold text-slate-900">
                  {inr(p.finalPrice ?? p.price)}
                  {p.discountPercentage > 0 && (
                    <span className="ml-1.5 text-xs font-normal text-slate-400 line-through">{inr(p.price)}</span>
                  )}
                </p>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={() => moveToCart(p)}
                    disabled={p.stock <= 0}
                    className="flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg bg-blue-600 text-sm font-semibold text-white disabled:bg-slate-300"
                  >
                    <ShoppingCart size={16} /> {p.stock <= 0 ? "Out of stock" : "Add to cart"}
                  </button>
                  <button
                    onClick={() => remove(p)}
                    aria-label="Remove"
                    className="grid h-10 w-10 place-items-center rounded-lg border border-slate-300 text-slate-500 hover:text-rose-600"
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {msg && (
        <div className="fixed bottom-24 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-slate-900 px-4 py-2 text-sm text-white shadow-lg">
          {msg}
        </div>
      )}
    </div>
  );
}
