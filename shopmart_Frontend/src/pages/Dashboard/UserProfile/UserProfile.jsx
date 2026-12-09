import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  Bell, Calendar, Camera, Eye, EyeOff, Heart, Lock, Mail, MapPin, Package,
  Phone, Save, Settings as Cog, ShoppingBag, User as UserIcon, CheckCircle2, Upload,
} from "lucide-react";
import { useAuth, getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { addressApi } from "../../../services/addressService";
import { ErrorNote, Loader, EmptyState } from "../../../components/dashboard/DashboardCard";
import Avatar from "../../../components/dashboard/Avatar";
import { useToast } from "../../../components/dashboard/Feedback";
import { syncUser } from "../../../components/dashboard/authSync";
import { fmtDate } from "../../../components/dashboard/format";
import { formatAddress } from "../../../services/addressService";

const TABS = [
  { key: "info", label: "Personal Info", icon: UserIcon },
  { key: "security", label: "Security", icon: Lock },
  { key: "addresses", label: "Addresses", icon: MapPin },
  { key: "prefs", label: "Preferences", icon: Cog },
];

const field = "h-11 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-sm text-slate-900 outline-none transition focus:border-blue-600 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:text-slate-500";
const btnBlue = "inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-60";

// Icon wala input
function Field({ label, required, icon: Icon, children, hint }) {
  return (
    <label className="block text-sm font-semibold text-slate-800">
      {label} {required && <span className="text-red-500">*</span>}
      <div className="relative mt-1.5">
        {Icon && <Icon size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />}
        {children}
      </div>
      {hint && <span className="mt-1 block text-xs font-normal text-slate-400">{hint}</span>}
    </label>
  );
}

const toDateInput = (d) => (d ? new Date(d).toISOString().slice(0, 10) : "");

export default function UserProfile() {
  const auth = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);

  const [tab, setTab] = useState("info");
  const [user, setUser] = useState(null);
  const [stats, setStats] = useState({ orders: 0, wishlist: 0, delivered: 0 });
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    let alive = true;
    accountApi.me().then((u) => alive && setUser(u)).catch((e) => alive && setError(getErrorMessage(e)));
    Promise.allSettled([accountApi.myOrders({ page: 1, limit: 100 }), accountApi.wishlist()]).then(([o, w]) => {
      if (!alive) return;
      const items = o.status === "fulfilled" ? o.value.items : [];
      setStats({
        orders: o.status === "fulfilled" ? o.value.total ?? items.length : 0,
        delivered: items.filter((x) => x.status === "delivered").length,
        wishlist: w.status === "fulfilled" ? w.value.length : 0,
      });
    });
    return () => {
      alive = false;
    };
  }, []);

  const pickAvatar = async (file) => {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast("Photo 2MB se choti honi chahiye", "error");
    setUploading(true);
    try {
      const updated = await accountApi.uploadAvatar(file);
      setUser((u) => ({ ...u, ...updated }));
      syncUser(auth, { ...(auth.user || {}), ...updated });
      toast("Profile picture badal gayi");
    } catch (e) {
      toast(getErrorMessage(e), "error");
    } finally {
      setUploading(false);
    }
  };

  if (!user && !error) return <Loader />;

  const verified = !!(user?.emailVerified || user?.isEmailVerified || user?.isVerified || user?.googleId);

  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="text-3xl font-black text-slate-900">My Profile</h1>
      <p className="mb-5 mt-1 text-slate-600">Apni account ki jaankari aur preferences yahin sambhalo.</p>
      <ErrorNote>{error}</ErrorNote>

      {user && (
        <>
          {/* Header card */}
          <section className="rounded-3xl bg-gradient-to-br from-blue-100 via-blue-50 to-indigo-100 p-5 sm:p-7">
            <div className="flex flex-col gap-6 md:flex-row md:items-center">
              <div className="flex flex-1 flex-col items-center gap-5 text-center sm:flex-row sm:text-left">
                <div className="relative shrink-0">
                  <Avatar user={user} size={116} className="ring-4 ring-white shadow-md" />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    disabled={uploading}
                    aria-label="Profile picture badlo"
                    className="absolute bottom-1 right-1 grid h-9 w-9 place-items-center rounded-full bg-blue-600 text-white shadow ring-2 ring-white hover:bg-blue-700 disabled:opacity-60"
                  >
                    <Camera size={16} />
                  </button>
                </div>
                <div className="min-w-0">
                  <h2 className="flex flex-wrap items-center justify-center gap-2 text-2xl font-black text-slate-900 sm:justify-start">
                    <span className="truncate">{user.name}</span>
                    {verified && <CheckCircle2 size={22} className="shrink-0 text-blue-600" aria-label="Verified" />}
                  </h2>
                  <p className="mt-2 flex items-center justify-center gap-2 text-sm text-slate-700 sm:justify-start"><Mail size={15} className="shrink-0 text-slate-500" /> <span className="truncate">{user.email}</span></p>
                  {user.phone && <p className="mt-1 flex items-center justify-center gap-2 text-sm text-slate-700 sm:justify-start"><Phone size={15} className="shrink-0 text-slate-500" /> {user.phone}</p>}
                  <span className="mt-3 inline-block rounded-full bg-blue-200/70 px-3 py-1 text-xs font-bold text-blue-800">
                    {uploading ? "Photo upload ho rahi hai..." : `Member since ${fmtDate(user.createdAt)}`}
                  </span>
                </div>
              </div>

              {/* Quick stats */}
              <div className="md:border-l md:border-blue-200/80 md:pl-7">
                <p className="mb-3 text-center text-lg font-black text-slate-900 md:text-left">Quick Stats</p>
                <div className="grid grid-cols-3 divide-x divide-blue-200/80">
                  <Stat icon={ShoppingBag} tone="text-blue-600" value={stats.orders} label="Total Orders" to="/dashboard/orders" />
                  <Stat icon={Heart} tone="text-red-500" value={stats.wishlist} label="Wishlist" to="/dashboard/wishlist" />
                  <Stat icon={Package} tone="text-emerald-600" value={stats.delivered} label="Delivered" to="/dashboard/orders" />
                </div>
              </div>
            </div>
          </section>

          {/* Tabs */}
          <div role="tablist" className="mt-6 flex w-full gap-1 overflow-x-auto rounded-2xl border border-slate-200 bg-white p-1 sm:w-fit">
            {TABS.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                role="tab"
                aria-selected={tab === key}
                onClick={() => setTab(key)}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-bold transition ${tab === key ? "bg-blue-600 text-white shadow" : "text-slate-600 hover:bg-slate-100"}`}
              >
                <Icon size={16} /> {label}
              </button>
            ))}
          </div>

          <div className="mt-4">
            {tab === "info" && <PersonalInfo user={user} setUser={setUser} auth={auth} toast={toast} uploading={uploading} onPick={() => fileRef.current?.click()} />}
            {tab === "security" && <Security toast={toast} />}
            {tab === "addresses" && <Addresses />}
            {tab === "prefs" && <Prefs user={user} toast={toast} />}
          </div>

          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={(e) => {
              pickAvatar(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
        </>
      )}
    </div>
  );
}

function Stat({ icon: Icon, tone, value, label, to }) {
  return (
    <Link to={to} className="flex flex-col items-center gap-1 px-3 py-1 text-center transition hover:opacity-80 sm:px-5">
      <Icon size={22} className={tone} />
      <span className="text-2xl font-black text-slate-900">{value}</span>
      <span className="text-xs text-slate-600">{label}</span>
    </Link>
  );
}

const Card = ({ title, children, className = "" }) => (
  <section className={`rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 ${className}`}>
    <h3 className="mb-5 text-xl font-black text-slate-900">{title}</h3>
    {children}
  </section>
);

/* ---------------- Personal Info ---------------- */
function PersonalInfo({ user, setUser, auth, toast, uploading, onPick }) {
  const [f, setF] = useState({
    name: user.name || "",
    phone: user.phone || "",
    gender: user.gender || "",
    dob: toDateInput(user.dob || user.dateOfBirth),
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    const phone = f.phone.trim();
    if (f.name.trim().length < 2) return setError("Naam kam se kam 2 akshar ka ho");
    if (phone && !/^[0-9+\-\s]{10,15}$/.test(phone)) return setError("Phone number sahi daalo (10 digit)");

    const basic = { name: f.name.trim() };
    if (phone) basic.phone = phone;
    const extra = {};
    if (f.gender) extra.gender = f.gender;
    if (f.dob) extra.dob = f.dob;

    setSaving(true);
    try {
      let updated;
      try {
        updated = await accountApi.updateMe({ ...basic, ...extra });
      } catch (err) {
        // Backend ke User model/validator mein gender/dob abhi nahi hain to baaki profile phir bhi save karo
        if (Object.keys(extra).length && err?.response?.status === 400) {
          updated = await accountApi.updateMe(basic);
          toast("Naam/phone save ho gaya. Gender aur DOB ke liye backend mein field jodni hogi.", "error");
        } else throw err;
      }
      setUser((u) => ({ ...u, ...updated }));
      syncUser(auth, { ...(auth.user || {}), ...updated });
      toast("Profile update ho gayi");
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
      <Card title="Profile Picture">
        <div className="flex flex-col items-center">
          <Avatar user={user} size={180} className="ring-4 ring-blue-50" />
          <button type="button" onClick={onPick} disabled={uploading} className="mt-5 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-blue-600 text-sm font-bold text-blue-600 transition hover:bg-blue-50 disabled:opacity-60">
            <Upload size={18} /> {uploading ? "Upload ho raha hai..." : "Upload Photo"}
          </button>
          <p className="mt-3 text-xs text-slate-500">JPG, PNG up to 2MB</p>
        </div>
      </Card>

      <Card title="Personal Information">
        <form onSubmit={submit}>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Full Name" required icon={UserIcon}>
              <input required minLength={2} maxLength={60} className={field} value={f.name} onChange={set("name")} />
            </Field>
            <Field label="Gender" icon={UserIcon}>
              <select className={`${field} appearance-none`} value={f.gender} onChange={set("gender")}>
                <option value="">Chuno</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
              </select>
            </Field>
            <Field label="Email Address" required icon={Mail} hint="Email badla nahi ja sakta.">
              <input disabled className={field} value={user.email || ""} />
            </Field>
            <Field label="Date of Birth" icon={Calendar}>
              <input type="date" max={new Date().toISOString().slice(0, 10)} className={field} value={f.dob} onChange={set("dob")} />
            </Field>
            <Field label="Phone Number" required icon={Phone}>
              <input type="tel" inputMode="tel" className={field} value={f.phone} onChange={set("phone")} placeholder="+91 98765 43210" />
            </Field>
          </div>

          {error && <p role="alert" className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}

          <div className="mt-6 flex justify-end">
            <button disabled={saving} className={btnBlue}>
              <Save size={17} /> {saving ? "Saving..." : "Update Profile"}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
}

/* ---------------- Security ---------------- */
function Security({ toast }) {
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));
  const type = show ? "text" : "password";

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (f.next.length < 8) return setError("Naya password kam se kam 8 characters ka ho");
    if (f.next !== f.confirm) return setError("Naya password aur confirm password match nahi karte");
    if (f.next === f.current) return setError("Naya password purane se alag hona chahiye");
    setSaving(true);
    try {
      await accountApi.changePassword({ current: f.current, next: f.next });
      toast("Password badal gaya");
      setF({ current: "", next: "", confirm: "" });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Password badlo" className="max-w-xl">
      <form onSubmit={submit} className="space-y-4">
        <Field label="Purana password" required icon={Lock}>
          <input required type={type} autoComplete="current-password" className={field} value={f.current} onChange={set("current")} />
        </Field>
        <Field label="Naya password" required icon={Lock} hint="Kam se kam 8 characters">
          <input required type={type} minLength={8} autoComplete="new-password" className={field} value={f.next} onChange={set("next")} />
        </Field>
        <Field label="Naya password dobara" required icon={Lock}>
          <input required type={type} autoComplete="new-password" className={field} value={f.confirm} onChange={set("confirm")} />
        </Field>
        <button type="button" onClick={() => setShow((s) => !s)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
          {show ? <EyeOff size={16} /> : <Eye size={16} />} {show ? "Password chhupao" : "Password dikhao"}
        </button>
        {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-600">{error}</p>}
        <div className="flex justify-end">
          <button disabled={saving} className={btnBlue}>{saving ? "Saving..." : "Password badlo"}</button>
        </div>
      </form>
    </Card>
  );
}

/* ---------------- Addresses ---------------- */
function Addresses() {
  const [list, setList] = useState(null);
  useEffect(() => {
    addressApi.list().then(setList).catch(() => setList([]));
  }, []);

  return (
    <Card title="Saved Addresses">
      {list === null ? (
        <Loader />
      ) : list.length === 0 ? (
        <EmptyState icon={MapPin} title="Abhi koi address save nahi hai" text="Delivery ke liye apna address jodo." action={<Link to="/dashboard/addresses" className={btnBlue}>Address jodo</Link>} />
      ) : (
        <>
          <ul className="grid gap-3 sm:grid-cols-2">
            {list.slice(0, 4).map((a) => (
              <li key={a.id || a._id} className="rounded-xl border border-slate-200 p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-slate-900">
                  <MapPin size={15} className="text-blue-600" /> {a.label || a.type || "Address"}
                  {a.isDefault && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-bold text-emerald-700">Default</span>}
                </p>
                <p className="mt-1.5 text-sm text-slate-600">{formatAddress(a)}</p>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex justify-end">
            <Link to="/dashboard/addresses" className={btnBlue}>Saare addresses sambhalo</Link>
          </div>
        </>
      )}
    </Card>
  );
}

/* ---------------- Preferences (is browser mein save hoti hain) ---------------- */
const PREF_KEY = "shopmart_prefs";
const PREF_ITEMS = [
  { key: "orderMail", label: "Order updates email par", hint: "Order confirm, ship aur deliver hone par" },
  { key: "offers", label: "Offers aur deals", hint: "Naye sale aur coupons ki jaankari" },
  { key: "sms", label: "SMS alerts", hint: "Delivery se pehle SMS" },
];

function Prefs({ toast }) {
  const initial = useMemo(() => {
    try {
      return { orderMail: true, offers: false, sms: false, ...JSON.parse(localStorage.getItem(PREF_KEY) || "{}") };
    } catch {
      return { orderMail: true, offers: false, sms: false };
    }
  }, []);
  const [p, setP] = useState(initial);

  const toggle = (k) => {
    const next = { ...p, [k]: !p[k] };
    setP(next);
    try {
      localStorage.setItem(PREF_KEY, JSON.stringify(next));
    } catch {
      /* private mode */
    }
    toast("Preference save ho gayi");
  };

  return (
    <Card title="Preferences" className="max-w-xl">
      <ul className="divide-y divide-slate-100">
        {PREF_ITEMS.map(({ key, label, hint }) => (
          <li key={key} className="flex items-center justify-between gap-4 py-4">
            <div className="flex items-start gap-3">
              <Bell size={18} className="mt-0.5 text-blue-600" />
              <div>
                <p className="text-sm font-bold text-slate-900">{label}</p>
                <p className="text-xs text-slate-500">{hint}</p>
              </div>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={p[key]}
              onClick={() => toggle(key)}
              className={`relative h-6 w-11 shrink-0 rounded-full transition ${p[key] ? "bg-blue-600" : "bg-slate-300"}`}
            >
              <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${p[key] ? "left-[22px]" : "left-0.5"}`} />
            </button>
          </li>
        ))}
      </ul>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-400"><CheckCircle2 size={13} /> Ye settings abhi sirf is browser mein save hoti hain.</p>
    </Card>
  );
}
