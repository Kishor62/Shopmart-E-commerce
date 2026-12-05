import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";

export default function Unauthorized() {
  return (
    <div className="grid min-h-[70vh] place-items-center bg-slate-50 p-6 text-center">
      <div>
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-rose-100 text-rose-600">
          <ShieldAlert size={30} />
        </div>
        <h1 className="text-2xl font-black text-slate-900">Access nahi hai</h1>
        <p className="mt-1 text-slate-500">Ye page sirf admin ke liye hai.</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/dashboard" className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white">
            Meri dashboard
          </Link>
          <Link to="/" className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-bold text-slate-700">
            Home
          </Link>
        </div>
      </div>
    </div>
  );
}
