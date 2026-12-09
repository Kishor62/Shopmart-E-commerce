import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { api } from "../api";

const AuthContext = createContext(null);

// Backend ke error response se padhne layak message nikalta hai
export const getErrorMessage = (err, fallback = "Kuch galat ho gaya") => {
  const d = err?.response?.data;
  if (d?.details?.length) return d.details.map((x) => x.message).join(", ");
  if (d?.message) return d.message;
  if (err?.code === "ERR_NETWORK")
    return "Server se connect nahi ho paya. Backend chal raha hai?";
  return fallback;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // page refresh par login check hone tak true

  // Page khulte hi cookie se check karo ki user login hai ya nahi
  useEffect(() => {
    api
      .get("/auth/me")
      .then((res) => setUser(res.data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  const login = useCallback(async (email, password) => {
    const res = await api.post("/auth/login", { email, password });
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const signup = useCallback(async ({ name, email, password, phone }) => {
    const body = { name, email, password };
    if (phone) body.phone = phone;
    const res = await api.post("/auth/register", body);
    setUser(res.data.user);
    return res.data.user;
  }, []);

  // Profile badalne ke baad latest user dubara laao
  const refreshUser = useCallback(async () => {
    const res = await api.get("/auth/session");
    setUser(res.data.user);
    return res.data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        signup,
        logout,
        refreshUser,
        isAdmin: user?.role === "admin",
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
