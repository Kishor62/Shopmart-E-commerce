import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { ErrorNote, PageHeader, Panel, btnPrimary, inputCls } from "../../../components/dashboard/DashboardCard";
import { useToast } from "../../../components/dashboard/Feedback";

export default function ChangePassword() {
  const toast = useToast();
  const navigate = useNavigate();
  const [f, setF] = useState({ current: "", next: "", confirm: "" });
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const set = (k) => (e) => setF((o) => ({ ...o, [k]: e.target.value }));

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
      navigate("/dashboard/profile");
    } catch (err) {
      setError(getErrorMessage(err));
      setSaving(false);
    }
  };

  const type = show ? "text" : "password";

  return (
    <div className="mx-auto max-w-xl">
      <PageHeader title="Password badlo" />
      <Panel>
        <form onSubmit={submit} className="space-y-4">
          <label className="block text-sm font-semibold">
            Abhi ka password
            <input required type={type} autoComplete="current-password" className={`${inputCls} mt-1`} value={f.current} onChange={set("current")} />
          </label>
          <label className="block text-sm font-semibold">
            Naya password
            <input required type={type} autoComplete="new-password" minLength={8} className={`${inputCls} mt-1`} value={f.next} onChange={set("next")} />
          </label>
          <label className="block text-sm font-semibold">
            Naya password dobara
            <input required type={type} autoComplete="new-password" className={`${inputCls} mt-1`} value={f.confirm} onChange={set("confirm")} />
          </label>

          <button type="button" onClick={() => setShow((s) => !s)} className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600">
            {show ? <EyeOff size={16} /> : <Eye size={16} />} {show ? "Passwords chhupao" : "Passwords dikhao"}
          </button>

          <ErrorNote>{error}</ErrorNote>

          <div className="flex justify-end gap-2 pt-2">
            <Link to="/dashboard/profile" className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100">Cancel</Link>
            <button disabled={saving} className={btnPrimary}>{saving ? "Saving..." : "Password badlo"}</button>
          </div>
        </form>
      </Panel>
    </div>
  );
}
