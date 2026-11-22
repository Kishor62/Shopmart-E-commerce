import { Link } from "react-router-dom";
import { Truck, ShieldCheck, RotateCcw, Wallet } from "lucide-react";

const POINTS = [
  { Icon: Truck, t: "Fast Delivery", d: "₹499 se upar ke orders par free delivery." },
  { Icon: Wallet, t: "Best Prices", d: "Har product ₹3000 ke andar, roz naye offers." },
  { Icon: RotateCcw, t: "Easy Returns", d: "7 din ke andar return ya replacement." },
  { Icon: ShieldCheck, t: "Secure Payment", d: "UPI, Cards, Netbanking ya Cash on Delivery." },
];

export default function About() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-black text-slate-900">About ShopMart</h1>
      <p className="mt-3 leading-relaxed text-slate-600">
        ShopMart ek modern online store hai jahan fashion, electronics, home aur grocery jaisi har category ka
        saaman sasti keemat par milta hai. Hamara maqsad hai ki shopping aasan, tez aur bharosemand ho.
      </p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {POINTS.map(({ Icon, t, d }) => (
          <div key={t} className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-5">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-blue-50 text-blue-600">
              <Icon size={24} />
            </span>
            <div>
              <h2 className="font-bold text-slate-900">{t}</h2>
              <p className="text-sm text-slate-500">{d}</p>
            </div>
          </div>
        ))}
      </div>
      <Link to="/products" className="mt-8 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white">
        Shopping shuru karo
      </Link>
    </div>
  );
}
