import { Link } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

export default function Logo({ className = "" }) {
  return (
    <Link to="/" className={`flex items-center gap-2 ${className}`} aria-label="ShopMart home">
      <span className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white">
        <ShoppingBag size={22} />
      </span>
      <span className="text-2xl font-black tracking-tight text-slate-900">
        Shop<span className="text-blue-600">Mart</span>
      </span>
    </Link>
  );
}
