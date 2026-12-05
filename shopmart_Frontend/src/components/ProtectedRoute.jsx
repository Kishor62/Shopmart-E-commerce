import { useEffect, useState } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../context/AuthContext";

// Login aur role ka frontend guard. (Asli suraksha backend ke protect/restrictTo se hoti hai.)
//
//   <Route element={<ProtectedRoute />}>                  -> koi bhi logged-in user
//   <Route element={<ProtectedRoute role="admin" />}>     -> sirf admin
//
// AuthContext ka user abhi load na hua ho (page refresh par), to ye GET /auth/me se khud check karta hai,
// isliye refresh par galti se login page par nahi bhejta.
// /auth/me alag-alag shape mein user de sakta hai: {user}, {data:{user}}, {data}, ya seedha user
const pickUser = (d) => {
  const u = d?.user ?? d?.data?.user ?? d?.data ?? d;
  return u && typeof u === "object" && (u.email || u.id || u._id) ? u : null;
};

export default function ProtectedRoute({ role, adminOnly, children }) {
  const auth = useAuth();
  const ctxUser = auth.user;
  const location = useLocation();
  const [state, setState] = useState(
    ctxUser ? { user: ctxUser } : { checking: true },
  );

  useEffect(() => {
    if (ctxUser) {
      setState({ user: ctxUser });
      return undefined;
    }
    let alive = true;
    api
      .get("/auth/me")
      .then((r) => alive && setState({ user: pickUser(r.data) }))
      .catch(() => alive && setState({ user: null }));
    return () => {
      alive = false;
    };
  }, [ctxUser]);

  if (state.checking) {
    return (
      <div className="grid min-h-[60vh] place-items-center text-sm text-slate-400">
        Checking access...
      </div>
    );
  }
  if (!state.user)
    return <Navigate to="/login" replace state={{ from: location }} />;
  const need = adminOnly ? "admin" : role;
  if (need && state.user.role !== need)
    return <Navigate to="/unauthorized" replace />;

  return children ?? <Outlet />;
}
