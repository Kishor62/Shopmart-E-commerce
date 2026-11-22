import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { api } from "../api";
import { computeTotals } from "../lib/cartMath";

const CartContext = createContext(null);

const STORAGE_KEY = "shopmart_cart_v2";
const MAX_QTY = 10;

const readStorage = () => {
  try {
    const v = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    return Array.isArray(v) ? v : [];
  } catch {
    return [];
  }
};

const capFor = (stock) => Math.min(MAX_QTY, stock > 0 ? stock : MAX_QTY);

export function CartProvider({ children }) {
  const [items, setItems] = useState(readStorage);
  const [shipping, setShipping] = useState({ freeShippingAbove: 499, shippingFee: 49 });
  const itemsRef = useRef(items);
  itemsRef.current = items;

  // Cart browser mein save hota hai (refresh par bhi rehta hai)
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      /* private mode */
    }
  }, [items]);

  // Delivery rule server se (backend .env ke saath hamesha match)
  useEffect(() => {
    api
      .get("/config")
      .then((r) =>
        setShipping({ freeShippingAbove: r.data.freeShippingAbove, shippingFee: r.data.shippingFee })
      )
      .catch(() => {});
  }, []);

  // Server se latest price / stock le aata hai. Hat chuke ya khatam products "unavailable" ho jaate hain.
  const refreshCart = useCallback(async () => {
    const ids = itemsRef.current.map((i) => i.id);
    if (!ids.length) return;
    try {
      const res = await api.get("/products", { params: { ids: ids.join(","), limit: 100 } });
      const fresh = new Map(res.data.products.map((p) => [p.id, p]));
      setItems((cur) =>
        cur.map((i) => {
          const p = fresh.get(i.id);
          if (!p) return { ...i, unavailable: true };
          const out = (p.stock ?? 0) <= 0;
          return {
            ...i,
            name: p.title,
            price: p.finalPrice ?? p.price,
            mrp: p.price,
            image: p.thumbnail || i.image,
            stock: p.stock,
            unavailable: out,
            quantity: out ? i.quantity : Math.min(i.quantity, capFor(p.stock)),
          };
        })
      );
    } catch {
      /* offline: purani values chalti rahengi */
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart]);

  const addToCart = useCallback((item) => {
    const id = String(item.id);
    const qty = Math.max(1, Number(item.quantity) || 1);
    const cap = capFor(item.stock);
    setItems((cur) => {
      const found = cur.find((i) => i.id === id);
      if (found) {
        return cur.map((i) =>
          i.id === id ? { ...i, quantity: Math.min(capFor(i.stock ?? item.stock), i.quantity + qty) } : i
        );
      }
      return [
        ...cur,
        {
          id,
          name: item.name ?? item.title,
          price: Number(item.price),
          mrp: Number(item.mrp ?? item.price),
          image: item.image ?? item.thumbnail,
          stock: item.stock,
          quantity: Math.min(cap, qty),
        },
      ];
    });
  }, []);

  const updateQuantity = useCallback((id, quantity) => {
    setItems((cur) =>
      cur.map((i) =>
        i.id === id ? { ...i, quantity: Math.max(1, Math.min(capFor(i.stock), Number(quantity) || 1)) } : i
      )
    );
  }, []);

  const removeFromCart = useCallback((id) => setItems((cur) => cur.filter((i) => i.id !== id)), []);
  const clearCart = useCallback(() => setItems([]), []);

  const totals = useMemo(() => computeTotals(items, shipping), [items, shipping]);

  const value = {
    items,
    cartItems: items, // purane naam (agar dusre pages use kar rahe hon)
    cart: items,
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
    refreshCart,
    totals,
    shipping,
    totalItems: totals.count, // Navbar badge
    cartTotal: totals.total,
    maxQty: MAX_QTY,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
};
