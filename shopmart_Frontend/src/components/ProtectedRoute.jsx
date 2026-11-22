import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Login ke bina page nahi khulega. adminOnly = sirf admin.
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading, isAdmin } = useAuth();
  const location = useLocation();

  if (loading) {
    return <div className="grid min-h-[50vh] place-items-center text-slate-500">Loading...</div>;
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  if (adminOnly && !isAdmin) return <Navigate to="/" replace />;
  return children;
}
