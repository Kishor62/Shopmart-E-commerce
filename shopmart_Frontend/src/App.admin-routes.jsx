// ---------------------------------------------------------------
// App.jsx mein ye 2 cheezein jodo. Ye file khud chalane ke liye nahi hai.
// ---------------------------------------------------------------

// 1) Upar imports mein:
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminCustomers from "./pages/admin/Customers";
import AdminCategories from "./pages/admin/Categories";
import AdminCoupons from "./pages/admin/Coupons";
import AdminAnalytics from "./pages/admin/Analytics";
import AdminSettings from "./pages/admin/Settings";
import AdminHome from "./pages/admin/AdminHome"; // aapka purana Home Page Manager

// 2) <Routes> ke andar (baaki routes ke saath):
//    Agar aapke paas pehle se "/admin" ya AdminHome ka route hai, use hata kar ye rakho.
//
// <Route path="/admin" element={<AdminLayout />}>
//   <Route index element={<AdminDashboard />} />
//   <Route path="products" element={<AdminProducts />} />
//   <Route path="orders" element={<AdminOrders />} />
//   <Route path="customers" element={<AdminCustomers />} />
//   <Route path="categories" element={<AdminCategories />} />
//   <Route path="coupons" element={<AdminCoupons />} />
//   <Route path="analytics" element={<AdminAnalytics />} />
//   <Route path="home" element={<AdminHome />} />
//   <Route path="settings" element={<AdminSettings />} />
// </Route>
//
// Note: agar aapka navbar/footer har page par dikhta hai, to /admin par use chhupana hoga
// (jaise: const isAdmin = useLocation().pathname.startsWith("/admin"); aur isAdmin par Navbar/Footer na dikhao).
