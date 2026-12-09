import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { AlertCircle, CheckCircle2, Eye, EyeOff } from "lucide-react";
import { api } from "../../api";
import { getErrorMessage } from "../../context/AuthContext";
import GoogleButton from "../../components/auth/GoogleButton";
import AuthShell, { fieldCls, submitCls, useAuthRole } from "../../components/auth/AuthShell";

// Login: upar se User ya Admin chuno, phir email aur password.
//  - Admin tab: login ke baad role "admin" na ho to turant logout kar deta hai.
//  - Asli suraksha backend ke protect/restrictTo("admin") se hoti hai, ye check sirf sahi page par bhejne ke liye hai.
export default function Login() {
  const [role, setRole] = useAuthRole();
  const location = useLocation();
  const notice = location.state?.notice;
  const from = location.state?.from?.pathname;

  const [form, setForm] = useState({ email: "", password: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isAdmin = role === "admin";
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  // Login (email ya Google) ke baad: role check + sahi page par bhejna
  const finish = async (res) => {
    let user = res.data.user;
    if (!user) user = (await api.get("/auth/me")).data.user; // agar login sirf cookie set karta ho

    if (isAdmin && user?.role !== "admin") {
      await api.post("/auth/logout").catch(() => {});
      setError("Ye account admin nahi hai. Customer account ke liye upar \"User\" chuno.");
      setBusy(false);
      return;
    }
    // User: home page (ya jis page se login par bheja gaya tha wahi). Dashboard tabhi khulta hai jab user profile par click kare.
    // Admin (Admin tab se login): /admin panel.
    const target = isAdmin ? (from?.startsWith("/admin") ? from : "/admin") : from && !from.startsWith("/admin") && from !== "/login" ? from : "/";
    window.location.assign(target); // poora reload: AuthContext naye login ke saath fresh load hota hai
  };

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await finish(await api.post("/auth/login", { email: form.email.trim(), password: form.password }));
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  const google = async (credential) => {
    setError("");
    setBusy(true);
    try {
      await finish(await api.post("/auth/google", { credential }));
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  return (
    <AuthShell
      role={role}
      onRole={setRole}
      title={isAdmin ? "Admin login" : "Wapas swagat hai"}
      subtitle={isAdmin ? "Admin email aur password se login karo." : "Apne ShopMart account mein login karo."}
      footer={
        isAdmin ? (
          <>
            Naya admin?{" "}
            <Link to="/register?role=admin" className="font-bold text-indigo-600">
              Admin signup
            </Link>
          </>
        ) : (
          <>
            Account nahi hai?{" "}
            <Link to="/register?role=user" className="font-bold text-indigo-600">
              Signup karo
            </Link>
          </>
        )
      }
    >
      {notice && (
        <p className="mb-4 flex items-start gap-2 rounded-lg bg-emerald-50 p-3 text-sm font-semibold text-emerald-700">
          <CheckCircle2 size={16} className="mt-0.5 shrink-0" /> {notice}
        </p>
      )}

      <form onSubmit={submit} className="space-y-4" noValidate={false}>
        <label className="block text-sm font-semibold text-slate-800">
          Email
          <input required type="email" autoComplete="email" className={fieldCls} value={form.email} onChange={set("email")} placeholder={isAdmin ? "admin@shopmart.in" : "you@example.com"} />
        </label>

        <label className="block text-sm font-semibold text-slate-800">
          <span className="flex items-center justify-between">
            Password
            <Link to="/forgot-password" className="text-xs font-bold text-indigo-600">
              Password bhool gaye?
            </Link>
          </span>
          <div className="relative">
            <input required type={show ? "text" : "password"} autoComplete="current-password" className={`${fieldCls} pr-11`} value={form.password} onChange={set("password")} />
            <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Password chhupao" : "Password dikhao"} className="absolute right-2 top-1/2 mt-0.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100">
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </label>

        {error && (
          <p role="alert" className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600">
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}

        <button disabled={busy} className={submitCls}>
          {busy ? "Login ho raha hai..." : isAdmin ? "Admin login" : "Login"}
        </button>
      </form>

      <GoogleButton onCredential={google} disabled={busy} />
    </AuthShell>
  );
}
