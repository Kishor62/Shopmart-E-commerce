import { api } from "../../api";

// Profile badalne ke baad AuthContext ka user bhi update karna hota hai, taaki navbar mein naya naam/photo dikhe.
// Aapke AuthContext mein user ko update karne wale function ka jo naam ho, wo neeche list mein jod do.
const UPDATERS = ["setUser", "updateUser", "refreshUser", "refresh", "fetchMe", "loadUser"];

export function syncUser(auth, user) {
  for (const name of UPDATERS) {
    if (typeof auth?.[name] === "function") {
      try {
        auth[name](user);
      } catch {
        /* ignore */
      }
      return true;
    }
  }
  return false; // AuthContext mein updater nahi mila, to naya naam page refresh par dikhega
}

export async function logout(auth) {
  try {
    if (typeof auth?.logout === "function") await auth.logout();
    else await api.post("/auth/logout");
  } catch {
    /* cookie pehle hi expire ho sakti hai */
  }
  window.location.assign("/login"); // poora reload: saari state saaf
}
