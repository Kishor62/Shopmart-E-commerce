import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { ErrorNote, Loader, PageHeader, Panel, btnPrimary, inputCls } from "../../../components/dashboard/DashboardCard";
import { useToast } from "../../../components/dashboard/Feedback";
import { syncUser } from "../../../components/dashboard/authSync";

export default function EditProfile() {
  const auth = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState(null);
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    accountApi
      .me()
      .then((u) => {
        setForm({ name: u.name || "", phone: u.phone || "" });
        setEmail(u.email || "");
      })
      .catch((e) => setError(getErrorMessage(e)));
  }, []);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    const phone = form.phone.trim();
    if (phone && !/^[0-9+\-\s]{10,15}$/.test(phone)) return setError("Phone number sahi daalo (10 digit)");
    setSaving(true);
    setError("");
    try {
      const body = { name: form.name.trim() };
      if (phone) body.phone = phone;
      const updated = await accountApi.updateMe(body);
      syncUser(auth, { ...(auth.user || {}), ...updated });
      toast("Profile update ho gayi");
      navigate("/dashboard/profile");
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  if (!form && !error) return <Loader />;

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Edit profile" />
      <ErrorNote>{error}</ErrorNote>
      {form && (
        <Panel>
          <form onSubmit={submit} className="space-y-4">
            <label className="block text-sm font-semibold">
              Full name
              <input required minLength={2} maxLength={60} className={`${inputCls} mt-1`} value={form.name} onChange={set("name")} />
            </label>
            <label className="block text-sm font-semibold">
              Email
              <input disabled className={`${inputCls} mt-1 bg-slate-100 text-slate-500`} value={email} />
              <span className="text-xs font-normal text-slate-400">Email badla nahi ja sakta.</span>
            </label>
            <label className="block text-sm font-semibold">
              Phone number
              <input type="tel" inputMode="tel" className={`${inputCls} mt-1`} value={form.phone} onChange={set("phone")} placeholder="98765 43210" />
            </label>
            <div className="flex justify-end gap-2 pt-2">
              <Link to="/dashboard/profile" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Cancel</Link>
              <button disabled={saving} className={btnPrimary}>{saving ? "Saving..." : "Save changes"}</button>
            </div>
          </form>
        </Panel>
      )}
    </div>
  );
}
