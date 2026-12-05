// ---------------------------------------------------------------------------
// Ye file chalane ke liye nahi hai. Isse apne App.jsx mein copy karo.
// Aapke purane routes jaise hain waise hi rehne do, bas ye jodo.
// ---------------------------------------------------------------------------

// 1) Imports (App.jsx ke upar):
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/dashboard/DashboardLayout";
import Unauthorized from "./pages/Unauthorized";

import UserDashboard from "./pages/Dashboard/UserDashboard";
import UserProfile from "./pages/Dashboard/UserProfile/UserProfile";
import EditProfile from "./pages/Dashboard/UserProfile/EditProfile";
import ChangePassword from "./pages/Dashboard/UserProfile/ChangePassword";
import MyOrders from "./pages/Dashboard/MyOrders/MyOrders";
import UserOrderDetails from "./pages/Dashboard/MyOrders/OrderDetails";
import MyWishlist from "./pages/Dashboard/MyWishlist/MyWishlist";
import MyAddresses from "./pages/Dashboard/MyAddresses/MyAddresses";
import UserSettings from "./pages/Dashboard/Settings/Settings";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ProductList from "./pages/admin/Products/ProductList";
import AddProduct from "./pages/admin/Products/AddProduct";
import EditProduct from "./pages/admin/Products/EditProduct";
import OrderList from "./pages/admin/Orders/OrderList";
import AdminOrderDetails from "./pages/admin/Orders/OrderDetails";
import UserList from "./pages/admin/Users/UserList";
import UserDetails from "./pages/admin/Users/UserDetails";
import CategoryList from "./pages/admin/Categories/CategoryList";
import CouponList from "./pages/admin/Coupons/CouponList";
import AdminSettings from "./pages/admin/Settings/AdminSettings";
import AdminHome from "./pages/admin/AdminHome"; // aapka purana Home Page Manager (wahi rehne do)

// 2) <Routes> ke andar, baaki routes ke saath:
//
// <Route path="/unauthorized" element={<Unauthorized />} />
//
// {/* Logged-in user ka dashboard */}
// <Route element={<ProtectedRoute />}>
//   <Route path="/dashboard" element={<DashboardLayout variant="user" />}>
//     <Route index element={<UserDashboard />} />
//     <Route path="profile" element={<UserProfile />} />
//     <Route path="profile/edit" element={<EditProfile />} />
//     <Route path="profile/change-password" element={<ChangePassword />} />
//     <Route path="orders" element={<MyOrders />} />
//     <Route path="orders/:id" element={<UserOrderDetails />} />
//     <Route path="wishlist" element={<MyWishlist />} />
//     <Route path="addresses" element={<MyAddresses />} />
//     <Route path="settings" element={<UserSettings />} />
//   </Route>
// </Route>
//
// {/* Sirf admin */}
// <Route element={<ProtectedRoute role="admin" />}>
//   <Route path="/admin" element={<DashboardLayout variant="admin" />}>
//     <Route index element={<AdminDashboard />} />
//     <Route path="products" element={<ProductList />} />
//     <Route path="products/add" element={<AddProduct />} />
//     <Route path="products/edit/:id" element={<EditProduct />} />
//     <Route path="orders" element={<OrderList />} />
//     <Route path="orders/:id" element={<AdminOrderDetails />} />
//     <Route path="users" element={<UserList />} />
//     <Route path="users/:id" element={<UserDetails />} />
//     <Route path="categories" element={<CategoryList />} />
//     <Route path="coupons" element={<CouponList />} />
//     <Route path="home" element={<AdminHome />} />
//     <Route path="settings" element={<AdminSettings />} />
//   </Route>
// </Route>
//
// Agar pehle se koi `/admin` ya `/dashboard` route hai, to use hata kar upar wale rakho (path same hone par purana pehle match hota hai).

// 3) Aapka Navbar/Footer har page par dikhta hai to dashboard par chhupao. App.jsx mein:
//
//   const { pathname } = useLocation();
//   const isDashboard = pathname.startsWith("/dashboard") || pathname.startsWith("/admin");
//   ...
//   {!isDashboard && <Navbar />}
//   <Routes>...</Routes>
//   {!isDashboard && <Footer />}
//
// 4) Navbar mein logged-in user ke liye ek link: <Link to="/dashboard">My Account</Link>
//    (admin ke liye <Link to="/admin">Admin</Link>)
