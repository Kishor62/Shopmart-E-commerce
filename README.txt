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


=== REAL LOCATION + SAVED ADDRESS SYSTEM ===
Install (frontend):  npm install leaflet@1.9.4 react-leaflet@4.2.1      (React 18 ke liye v4)
Backend .env mein (optional par achha):  GEO_CONTACT_EMAIL=aapka@email.com   (Nominatim policy: User-Agent mein contact)
Backend (naye):  models/Address.js, controllers/addressController.js, controllers/geoController.js,
                 routes/addressRoutes.js, routes/geoRoutes.js, routes/index.js (2 imports + 2 router.use)
  GET/POST /api/addresses, PUT/DELETE /api/addresses/:id, PATCH /api/addresses/:id/default  (login zaroori, sirf apne address)
  GET /api/geo/search?q=  /api/geo/reverse?lat=&lon=  /api/geo/pincode/:pin   (public, cache + rate limit)
  Purane user.addresses pehli baar GET /api/addresses par ek baar apne aap import ho jate hain.
Frontend (naye): services/addressService.js, context/LocationContext.jsx, components/location/*, pages/Dashboard/MyAddresses/MyAddresses.jsx
  App.jsx mein <LocationProvider> (CartProvider ke andar) lagana zaroori hai.
Navbar:   <LocationButton />  (components/location/LocationButton.jsx) apne Navbar.jsx mein lagao.
Checkout: <CheckoutAddress onChange={setAddress} /> lagao; order payload mein addressId: address.id bhejo;
          backend order controller mein:  const shipping = await resolveShippingAddress(req.user._id, req.body.addressId);
          (addressController.js se import). Ye address ki copy deta hai, null aaye to order mat banao.


=== GOOGLE LOGIN ===
Backend:  npm install google-auth-library
          .env:  GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com
          naye: controllers/googleAuthController.js, routes/index.js mein POST /api/auth/google
Frontend: .env:  VITE_GOOGLE_CLIENT_ID=xxxxxxxx.apps.googleusercontent.com   (dono jagah SAME Client ID; Client Secret ki zaroorat nahi)
          naya: components/auth/GoogleButton.jsx (Login aur Signup mein lagaya hua hai; Client ID na ho to button chhup jata hai)
Google Cloud Console: OAuth client (Web) -> Authorized JavaScript origins mein http://localhost:5173 (aur live domain).
Admin Google se nahi banta (sirf ADMIN_SIGNUP_CODE wala raasta). Naya Google user hamesha role "user" hota hai.
Dev server aur backend dono restart karo (.env badalne ke baad).


=== ORDER TRACKING ===
Naye frontend files:
  components/orders/OrderCard.jsx, components/orders/TrackingTimeline.jsx
  pages/Dashboard/MyOrders/OrderTracking.jsx
Badle: pages/Dashboard/MyOrders/MyOrders.jsx (cards), App.jsx (route /dashboard/orders/:id/track)
Map par sirf DELIVERY ki jagah dikhti hai (order ke shippingAddress.latitude/longitude se). Rider ki live GPS nahi, uske liye delivery partner ka GPS feed chahiye.
Courier card tab dikhta hai jab order mein courier{name,phone,trackingId} ya courierName/courierPhone/trackingId ho.
Timeline ki tareekhen order.statusHistory (ya history/timeline) se aati hain, warna createdAt/deliveredAt se.
