import { Link } from "react-router-dom";
import Logo from "./Logo";

export default function Footer() {
  return (
    <footer className="mt-10 border-t border-slate-200 bg-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Logo />
          <p className="mt-3 text-sm text-slate-500">Best prices, fast delivery aur easy returns. Har cheez ₹3000 ke andar.</p>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-bold text-slate-900">Shop</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link to="/products" className="hover:text-blue-600">All Products</Link></li>
            <li><Link to="/categories" className="hover:text-blue-600">Categories</Link></li>
            <li><Link to="/products?sort=discount" className="hover:text-blue-600">Top Deals</Link></li>
            <li><Link to="/products?maxPrice=499" className="hover:text-blue-600">Under ₹499</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-bold text-slate-900">Account</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link to="/profile" className="hover:text-blue-600">My Profile</Link></li>
            <li><Link to="/order-history" className="hover:text-blue-600">My Orders</Link></li>
            <li><Link to="/wishlist" className="hover:text-blue-600">Wishlist</Link></li>
            <li><Link to="/cart" className="hover:text-blue-600">Cart</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 text-sm font-bold text-slate-900">Company</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li><Link to="/about" className="hover:text-blue-600">About Us</Link></li>
            <li><Link to="/contact" className="hover:text-blue-600">Contact Us</Link></li>
          </ul>
        </div>
      </div>
      <p className="border-t border-slate-100 py-4 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} ShopMart. All rights reserved.
      </p>
    </footer>
  );
}
