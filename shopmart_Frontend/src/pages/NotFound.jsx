import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <p className="text-7xl font-black text-blue-600">404</p>
        <h1 className="mt-2 text-xl font-bold text-slate-900">Page nahi mila</h1>
        <p className="mt-1 text-slate-500">Ye page hata diya gaya hai ya link galat hai.</p>
        <Link to="/" className="mt-5 inline-block rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white">
          Home par jao
        </Link>
      </div>
    </div>
  );
}
