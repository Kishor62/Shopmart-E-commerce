import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Heart, ShoppingCart, Trash2 } from "lucide-react";
import { useCart } from "../../../context/CartContext";
import { getErrorMessage } from "../../../context/AuthContext";
import { removeWish } from "../../../redux/slices/wishlistSlice";
import { accountApi } from "../../../services/accountService";
import { EmptyState, ErrorNote, Loader, PageHeader, btnGhost } from "../../../components/dashboard/DashboardCard";
import { useToast } from "../../../components/dashboard/Feedback";
import { inr } from "../../../components/dashboard/format";

export default function MyWishlist() {
  const { addToCart } = useCart();
  const dispatch = useDispatch();
  const toast = useToast();
  const [products, setProducts] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    accountApi.wishlist().then(setProducts).catch((e) => {
      setProducts([]);
      setError(getErrorMessage(e));
    });
  }, []);

  const remove = async (p) => {
    try {
      await accountApi.toggleWishlist(p.id); // toggle: wishlist mein hai to hata deta hai
      dispatch(removeWish(p.id));
      setProducts((list) => list.filter((x) => x.id !== p.id));
      toast("Wishlist se hata diya");
    } catch (e) {
      toast(getErrorMessage(e), "error");
    }
  };

  const addCart = (p) => {
    const price = p.finalPrice ?? p.price;
    addToCart({ id: p.id, name: p.title, price, image: p.thumbnail, mrp: p.price, stock: p.stock, quantity: 1 });
    toast("Cart mein add ho gaya");
  };

  if (!products) return <Loader />;

  return (
    <div>
      <PageHeader title="My Wishlist" subtitle={`${products.length} saved products`} />
      <ErrorNote>{error}</ErrorNote>

      {products.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white">
          <EmptyState icon={Heart} title="Wishlist khali hai" text="Jo products pasand aayein unhe heart dabakar yahan save karo." action={<Link to="/products" className={btnGhost}>Products dekho</Link>} />
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
          {products.map((p) => {
            const price = p.finalPrice ?? p.price;
            const out = (p.stock ?? 1) <= 0;
            return (
              <div key={p.id} className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white">
                <Link to={`/product/${p.id}`} className="block aspect-square bg-slate-50">
                  <img src={p.thumbnail} alt={p.title} loading="lazy" className="h-full w-full object-contain p-3" />
                </Link>
                <div className="flex flex-1 flex-col gap-1 p-3">
                  <Link to={`/product/${p.id}`} className="line-clamp-2 text-sm font-semibold text-slate-800">{p.title}</Link>
                  <p className="flex flex-wrap items-baseline gap-x-2">
                    <b className="text-slate-900">{inr(price)}</b>
                    {p.discountPercentage > 0 && <span className="text-xs text-slate-400 line-through">{inr(p.price)}</span>}
                  </p>
                  {out && <p className="text-xs font-bold text-rose-600">Out of stock</p>}
                  <div className="mt-auto flex gap-2 pt-2">
                    <button onClick={() => addCart(p)} disabled={out} className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg bg-indigo-600 text-xs font-bold text-white hover:bg-indigo-700 disabled:bg-slate-300">
                      <ShoppingCart size={15} /> Add to cart
                    </button>
                    <button onClick={() => remove(p)} aria-label="Wishlist se hatao" className="grid h-9 w-9 place-items-center rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50">
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
