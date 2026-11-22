import { lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import { useDispatch } from "react-redux";
import { CartProvider } from "./context/CartContext";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { api } from "./api";
import { setWishlist, clearWishlist } from "./redux/slices/wishlistSlice";

import ProtectedRoute from "./components/ProtectedRoute";
import ErrorBoundary from "./components/ErrorBoundary";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import BottomNav from "./components/BottomNav";
import { HomeSkeleton } from "./components/Skeleton";

// Lazy pages: har page ka code tabhi download hota hai jab user wahan jaye
const Home = lazy(() => import("./pages/Home"));
const Products = lazy(() => import("./pages/Products"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Categories = lazy(() => import("./pages/Categories"));
const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Login = lazy(() => import("./pages/Auth/Login"));
const Signup = lazy(() => import("./pages/Auth/Signup"));
const ForgotPassword = lazy(() => import("./pages/Auth/Forgotpass"));
const Profile = lazy(() => import("./pages/Dashboard/Profile"));
const Settings = lazy(() => import("./pages/Dashboard/Setting"));
const OrderHistory = lazy(() => import("./pages/Dashboard/OrderHistory"));
const AdminHome = lazy(() => import("./pages/admin/AdminHome"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));

// Page badalne par upar scroll kar deta hai
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

// Login hote hi wishlist ke ids redux mein (Navbar ka heart count), logout par saaf
function WishlistSync() {
  const { user } = useAuth();
  const dispatch = useDispatch();
  useEffect(() => {
    if (!user) return void dispatch(clearWishlist());
    api
      .get("/wishlist")
      .then((r) => dispatch(setWishlist(r.data.products.map((p) => p.id))))
      .catch(() => {});
  }, [user, dispatch]);
  return null;
}

// Page mein error aaye to navbar bana rahe, error dikhe
function Routed({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <CartProvider>
          <WishlistSync />
          {/* flex-col: content kam ho toh bhi Footer neeche rehta hai */}
          <div className="flex min-h-screen flex-col bg-[#F6F7FB] font-sans text-slate-900">
            <Navbar />

            <main className="flex-1">
              <Routed>
                <Suspense fallback={<HomeSkeleton />}>
                  <Routes>
                    {/* ========== Public ========== */}
                    <Route path="/" element={<Home />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/signup" element={<Signup />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/products" element={<Products />} />
                    <Route path="/all/products" element={<Products />} />
                    <Route path="/categories" element={<Categories />} />
                    <Route path="/product/:id" element={<ProductDetails />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/about" element={<About />} />
                    <Route path="/contact" element={<Contact />} />

                    {/* ========== Login zaroori ========== */}
                    <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
                    <Route path="/order-success/:id" element={<ProtectedRoute><OrderSuccess /></ProtectedRoute>} />
                    <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
                    <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
                    <Route path="/order-history" element={<ProtectedRoute><OrderHistory /></ProtectedRoute>} />

                    {/* ========== Sirf admin ========== */}
                    <Route path="/admin/home" element={<ProtectedRoute adminOnly><AdminHome /></ProtectedRoute>} />

                    {/* 404 */}
                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </Routed>
            </main>

            <Footer />

            {/* Mobile bottom tab bar + uske neeche content na chhupe, isliye jagah */}
            <BottomNav />
            <div className="h-20 md:hidden" />
          </div>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
