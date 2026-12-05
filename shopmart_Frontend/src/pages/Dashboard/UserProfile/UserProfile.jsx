import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Camera, KeyRound, Mail, Pencil, Phone, ShieldCheck } from "lucide-react";
import { useAuth, getErrorMessage } from "../../../context/AuthContext";
import { accountApi } from "../../../services/accountService";
import { ErrorNote, Loader, PageHeader, Panel, btnGhost, btnPrimary } from "../../../components/dashboard/DashboardCard";
import Avatar from "../../../components/dashboard/Avatar";
import { useToast } from "../../../components/dashboard/Feedback";
import { syncUser } from "../../../components/dashboard/authSync";
import { fmtDate } from "../../../components/dashboard/format";

const Row = ({ icon: Icon, label, children }) => (
  <div className="flex items-center gap-3 py-3">
    <div className="grid h-9 w-9 place-items-center rounded-lg bg-slate-100 text-slate-500">
      <Icon size={18} />
    </div>
    <div className="min-w-0">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="truncate font-semibold text-slate-900">{children || "—"}</p>
    </div>
  </div>
);

export default function UserProfile() {
  const auth = useAuth();
  const toast = useToast();
  const fileRef = useRef(null);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    accountApi.me().then(setUser).catch((e) => setError(getErrorMessage(e)));
  }, []);

  const pickAvatar = async (file) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) return toast("Photo 3MB se choti honi chahiye", "error");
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

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader
        title="My Profile"
        actions={
          <>
            <Link to="/dashboard/profile/edit" className={btnPrimary}><Pencil size={16} /> Edit profile</Link>
            <Link to="/dashboard/profile/change-password" className={btnGhost}><KeyRound size={16} /> Password badlo</Link>
          </>
        }
      />
      <ErrorNote>{error}</ErrorNote>

      {user && (
        <Panel>
          <div className="flex flex-col items-center gap-3 border-b border-slate-100 pb-5 sm:flex-row sm:items-center">
            <div className="relative">
              <Avatar user={user} size={96} />
              <button
                onClick={() => fileRef.current?.click()}
                disabled={uploading}
                aria-label="Profile picture badlo"
                className="absolute -bottom-1 -right-1 grid h-9 w-9 place-items-center rounded-full bg-indigo-600 text-white shadow hover:bg-indigo-700 disabled:opacity-60"
              >
                <Camera size={16} />
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  pickAvatar(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </div>
            <div className="text-center sm:text-left">
              <h2 className="text-2xl font-black text-slate-900">{user.name}</h2>
              <p className="text-sm text-slate-500">
                {uploading ? "Photo upload ho rahi hai..." : `Member since ${fmtDate(user.createdAt)}`}
              </p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            <Row icon={Mail} label="Email">{user.email}</Row>
            <Row icon={Phone} label="Phone number">{user.phone}</Row>
            <Row icon={ShieldCheck} label="Account type"><span className="capitalize">{user.role || "user"}</span></Row>
          </div>
        </Panel>
      )}
    </div>
  );
}
