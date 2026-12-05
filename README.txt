SHOPMART - meri banayi hui saari files (aapke maujooda project mein copy karne ke liye)
=====================================================================================
Ye poora project nahi hai. Aapke Home, Cart, Checkout, models, validators, AuthContext wagairah
mere paas nahi hain, isliye wo isme nahi hain. Inhe apne project ke upar same folder mein copy karo.

BACKEND  (shopmart_Backend/src)
  npm i multer
  User model mein jodo:  avatar: { type: String, default: "" }
  naya:     middleware/upload.js, controllers/accountController.js, controllers/adminController.js,
            routes/accountRoutes.js, routes/adminRoutes.js, models/Coupon.js, models/Settings.js
  badla:    app.js, routes/index.js   (aapke purane code mein bas chhote jod hain, diff dekh kar milao)

FRONTEND (shopmart_Frontend/src)
  App.dashboard-routes.jsx   -> isme se imports aur <Route> App.jsx mein copy karo, phir ye file hata do
  components/ProtectedRoute.jsx, components/dashboard/*, services/*, pages/Dashboard/*, pages/admin/*,
  pages/Unauthorized.jsx
  pages/ProductDetails.jsx   -> pincode ab save nahi hota (aapka version badla hai, sirf PincodeBar)
  pages/admin/AdminHome.jsx  -> banner/card manager, image upload ke saath
  public/banners/*.jpg       -> ready banner (1200x500) aur card (400x400) images, bina text ke

PEHLE CHECK KARNA (andaza lagaya hai):
  1. Address/password ke field naam: pages/Dashboard/MyAddresses/MyAddresses.jsx (FIELDS) aur services/accountService.js (PASSWORD_FIELDS)
  2. Order ke fields: components/dashboard/format.js
  3. Order status ke naam: ORDER_STATUSES (format.js)
  4. Model ke naam (Order, User, Product, Category): controllers/adminController.js
  5. AuthContext ka user-update function: components/dashboard/authSync.js


=== LOGIN / SIGNUP (User + Admin tabs) ===
Frontend (naye files):
  src/components/auth/AuthShell.jsx, src/pages/Auth/Login.jsx, src/pages/Auth/Register.jsx
  -> App.jsx mein: <Route path="/login" element={<Login/>}/> aur <Route path="/register" element={<Register/>}/>
  -> Purani Login/Register files ka BACKUP le lo, phir replace karo.
Backend (naya):
  src/controllers/adminAuthController.js + routes/index.js mein POST /auth/register-admin
  -> .env mein ADMIN_SIGNUP_CODE=<kam se kam 8 akshar ka lamba secret> daalo. Bina iske admin signup band rehta hai (503).
  -> Ye code sirf owner ko do. Galat code par account banta hi nahi.
  -> Zaroori: registerSchema aur register controller req.body.role ko accept NAHI karne chahiye
     (warna koi bhi /auth/register se khud ko admin bana lega).
Flow: Admin signup -> account user ki tarah banta hai -> server role=admin set karta hai -> logout -> Login (Admin tab) -> /admin.
Admin tab par login karne par agar role admin nahi hai to turant logout + error.
