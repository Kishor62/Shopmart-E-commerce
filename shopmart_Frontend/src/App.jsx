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
import DashboardLayout from "./components/dashboard/DashboardLayout";

// Lazy pages
const Home = lazy(() => import("./pages/Home"));
const Products = lazy(() => import("./pages/Products"));
const ProductDetails = lazy(() => import("./pages/ProductDetails"));
const Categories = lazy(() => import("./pages/Categories"));
const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const Checkout = lazy(() => import("./pages/Checkout"));
const OrderSuccess = lazy(() => import("./pages/OrderSuccess"));
const NotFound = lazy(() => import("./pages/NotFound"));
const Unauthorized = lazy(() => import("./pages/Unauthorized"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));

// Auth (User/Admin tabs wale naye pages)
const Login = lazy(() => import("./pages/Auth/Login"));
const Register = lazy(() => import("./pages/Auth/Register"));
const ForgotPassword = lazy(() => import("./pages/Auth/Forgotpass"));

// Purane user pages (chaho to baad mein hata sakte ho; ab /dashboard use hota hai)
const Profile = lazy(() => import("./pages/Dashboard/Profile"));
const Settings = lazy(() => import("./pages/Dashboard/Setting"));
const OrderHistory = lazy(() => import("./pages/Dashboard/OrderHistory"));

// User dashboard
const UserDashboard = lazy(() => import("./pages/Dashboard/UserDashboard"));
const UserProfile = lazy(
  () => import("./pages/Dashboard/UserProfile/UserProfile"),
);
const EditProfile = lazy(
  () => import("./pages/Dashboard/UserProfile/EditProfile"),
);
const ChangePassword = lazy(
  () => import("./pages/Dashboard/UserProfile/ChangePassword"),
);
const MyOrders = lazy(() => import("./pages/Dashboard/MyOrders/MyOrders"));
const UserOrderDetails = lazy(
  () => import("./pages/Dashboard/MyOrders/OrderDetails"),
);
const MyWishlist = lazy(
  () => import("./pages/Dashboard/MyWishlist/MyWishlist"),
);
const MyAddresses = lazy(
  () => import("./pages/Dashboard/MyAddresses/MyAddresses"),
);
const UserSettings = lazy(() => import("./pages/Dashboard/Settings/Settings"));

// Admin
const AdminHome = lazy(() => import("./pages/admin/AdminHome"));
const AdminDashboard = lazy(() => import("./pages/admin/AdminDashboard"));
const ProductList = lazy(() => import("./pages/admin/Products/ProductList"));
const AddProduct = lazy(() => import("./pages/admin/Products/AddProduct"));
const EditProduct = lazy(() => import("./pages/admin/Products/EditProduct"));
const OrderList = lazy(() => import("./pages/admin/Orders/OrderList"));
const AdminOrderDetails = lazy(
  () => import("./pages/admin/Orders/OrderDetails"),
);
const UserList = lazy(() => import("./pages/admin/Users/UserList"));
const UserDetails = lazy(() => import("./pages/admin/Users/UserDetails"));
const CategoryList = lazy(
  () => import("./pages/admin/Categories/CategoryList"),
);
const CouponList = lazy(() => import("./pages/admin/Coupons/CouponList"));
const AdminSettings = lazy(
  () => import("./pages/admin/Settings/AdminSettings"),
);

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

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

function Routed({ children }) {
  const { pathname } = useLocation();
  return <ErrorBoundary resetKey={pathname}>{children}</ErrorBoundary>;
}

// Login/Signup, /dashboard aur /admin ke apne layout hain: wahan site ka Navbar/Footer nahi dikhana
function Shell({ children }) {
  const { pathname } = useLocation();
  const bare =
    /^\/(login|register|dashboard|admin)(\/|$)/.test(pathname) ||
    pathname === "/unauthorized";
  return (
    <div className="flex min-h-screen flex-col bg-[#F6F7FB] font-sans text-slate-900">
      {!bare && <Navbar />}
      <main className="flex-1">{children}</main>
      {!bare && <Footer />}
      {!bare && <BottomNav />}
      {!bare && <div className="h-20 md:hidden" />}
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <CartProvider>
          <WishlistSync />
          <Shell>
            <Routed>
              <Suspense fallback={<HomeSkeleton />}>
                <Routes>
                  {/* ========== Public ========== */}
                  <Route path="/" element={<Home />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route path="/unauthorized" element={<Unauthorized />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/all/products" element={<Products />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/product/:id" element={<ProductDetails />} />
                  <Route path="/cart" element={<Cart />} />
                  <Route path="/wishlist" element={<Wishlist />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/contact" element={<Contact />} />

                  {/* ========== Login zaroori ========== */}
                  <Route
                    path="/checkout"
                    element={
                      <ProtectedRoute>
                        <Checkout />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/order-success/:id"
                    element={
                      <ProtectedRoute>
                        <OrderSuccess />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <Profile />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/settings"
                    element={
                      <ProtectedRoute>
                        <Settings />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/order-history"
                    element={
                      <ProtectedRoute>
                        <OrderHistory />
                      </ProtectedRoute>
                    }
                  />

                  {/* ========== User Dashboard ========== */}
                  <Route element={<ProtectedRoute />}>
                    <Route
                      path="/dashboard"
                      element={<DashboardLayout variant="user" />}
                    >
                      <Route index element={<UserDashboard />} />
                      <Route path="profile" element={<UserProfile />} />
                      <Route path="profile/edit" element={<EditProfile />} />
                      <Route
                        path="profile/change-password"
                        element={<ChangePassword />}
                      />
                      <Route path="orders" element={<MyOrders />} />
                      <Route path="orders/:id" element={<UserOrderDetails />} />
                      <Route path="wishlist" element={<MyWishlist />} />
                      <Route path="addresses" element={<MyAddresses />} />
                      <Route path="settings" element={<UserSettings />} />
                    </Route>
                  </Route>

                  {/* ========== Admin (sirf admin) ========== */}
                  <Route element={<ProtectedRoute role="admin" />}>
                    <Route
                      path="/admin"
                      element={<DashboardLayout variant="admin" />}
                    >
                      <Route index element={<AdminDashboard />} />
                      <Route path="home" element={<AdminHome />} />
                      <Route path="products" element={<ProductList />} />
                      <Route path="products/new" element={<AddProduct />} />
                      <Route
                        path="products/:id/edit"
                        element={<EditProduct />}
                      />
                      <Route path="orders" element={<OrderList />} />
                      <Route
                        path="orders/:id"
                        element={<AdminOrderDetails />}
                      />
                      <Route path="users" element={<UserList />} />
                      <Route path="users/:id" element={<UserDetails />} />
                      <Route path="categories" element={<CategoryList />} />
                      <Route path="coupons" element={<CouponList />} />
                      <Route path="settings" element={<AdminSettings />} />
                    </Route>
                  </Route>

                  {/* 404 */}
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </Routed>
          </Shell>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
