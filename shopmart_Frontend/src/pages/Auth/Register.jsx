import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, Eye, EyeOff, KeyRound } from "lucide-react";
import { api } from "../../api";
import { getErrorMessage } from "../../context/AuthContext";
import AuthShell, {
  fieldCls,
  submitCls,
  useAuthRole,
} from "../../components/auth/AuthShell";

// Signup: upar se User ya Admin chuno.
//  - User: POST /auth/register (aapka purana route)
//  - Admin: POST /auth/register-admin, jisme "Admin access code" zaroori hai.
//    Code backend ke .env ki ADMIN_SIGNUP_CODE se match hona chahiye, warna account banta hi nahi.
export default function Register() {
  const [role, setRole] = useAuthRole();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
    adminCode: "",
  });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const isAdmin = role === "admin";
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.name.trim().length < 2)
      return setError("Naam kam se kam 2 akshar ka ho");
    if (form.password.length < 8)
      return setError("Password kam se kam 8 characters ka ho");
    if (form.password !== form.confirm)
      return setError("Password aur confirm password match nahi karte");

    const body = {
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
    };

    setBusy(true);
    try {
      if (isAdmin) {
        await api.post("/auth/register-admin", {
          ...body,
          adminCode: form.adminCode.trim(),
        });
        // Backend ab account ko admin bana chuka hai. Purani (user wali) cookie hatao aur fresh admin login karwao.
        await api.post("/auth/logout").catch(() => {});
        navigate("/login?role=admin", {
          replace: true,
          state: { notice: "Admin account ban gaya. Ab login karo." },
        });
        return;
      }
      await api.post("/auth/register", body);
      window.location.assign("/dashboard"); // poora reload: AuthContext naye login ke saath load hota hai
    } catch (err) {
      setError(getErrorMessage(err));
      setBusy(false);
    }
  };

  const type = show ? "text" : "password";

  return (
    <AuthShell
      role={role}
      onRole={setRole}
      title={isAdmin ? "Admin signup" : "Account banao"}
      subtitle={
        isAdmin
          ? "Admin banne ke liye aapko admin access code chahiye."
          : "Kuch hi second mein ShopMart account banao."
      }
      footer={
        <>
          Pehle se account hai?{" "}
          <Link
            to={`/login?role=${role}`}
            className="font-bold text-indigo-600"
          >
            Login karo
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block text-sm font-semibold text-slate-800">
          Full name
          <input
            required
            minLength={2}
            maxLength={60}
            autoComplete="name"
            className={fieldCls}
            value={form.name}
            onChange={set("name")}
          />
        </label>

        <label className="block text-sm font-semibold text-slate-800">
          Email
          <input
            required
            type="email"
            autoComplete="email"
            className={fieldCls}
            value={form.email}
            onChange={set("email")}
            placeholder={isAdmin ? "admin@shopmart.in" : "you@example.com"}
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-800">
            Password
            <div className="relative">
              <input
                required
                type={type}
                minLength={8}
                autoComplete="new-password"
                className={`${fieldCls} pr-11`}
                value={form.password}
                onChange={set("password")}
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                aria-label={show ? "Password chhupao" : "Password dikhao"}
                className="absolute right-2 top-1/2 mt-0.5 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-slate-500 hover:bg-slate-100"
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </label>
          <label className="block text-sm font-semibold text-slate-800">
            Confirm password
            <input
              required
              type={type}
              autoComplete="new-password"
              className={fieldCls}
              value={form.confirm}
              onChange={set("confirm")}
            />
          </label>
        </div>

        {isAdmin && (
          <label className="block text-sm font-semibold text-slate-800">
            Admin access code
            <div className="relative">
              <KeyRound
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 mt-0.5 -translate-y-1/2 text-slate-400"
              />
              <input
                required
                type="password"
                autoComplete="off"
                className={`${fieldCls} pl-9`}
                value={form.adminCode}
                onChange={set("adminCode")}
                placeholder="Owner se code maango"
              />
            </div>
            <span className="text-xs font-normal text-slate-400">
              Ye code sirf store owner ke paas hota hai.
            </span>
          </label>
        )}

        {error && (
          <p
            role="alert"
            className="flex items-start gap-2 rounded-lg bg-red-50 p-3 text-sm text-red-600"
          >
            <AlertCircle size={16} className="mt-0.5 shrink-0" /> {error}
          </p>
        )}

        <button disabled={busy} className={submitCls}>
          {busy
            ? "Account ban raha hai..."
            : isAdmin
              ? "Admin account banao"
              : "Signup karo"}
        </button>
      </form>
    </AuthShell>
  );
}
