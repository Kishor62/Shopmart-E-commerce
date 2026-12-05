// Logged-in user ke apne data ke saare API calls. Ye sab aapke backend ke pehle se bane routes hain,
// sirf `/account/*` (profile picture, address edit) naye hain.
import { api } from "../api";

const list = (data, keys) => {
  if (Array.isArray(data)) return data;
  for (const k of keys) if (Array.isArray(data?.[k])) return data[k];
  return [];
};

// Aapke validators ke hisaab se field ke naam. Alag hon to yahin badlo.
export const PASSWORD_FIELDS = { current: "currentPassword", next: "newPassword" };

export const accountApi = {
  me: () => api.get("/auth/me").then((r) => r.data.user ?? r.data),
  updateMe: (d) => api.patch("/auth/me", d).then((r) => r.data.user ?? r.data),
  changePassword: ({ current, next }) =>
    api.patch("/auth/change-password", { [PASSWORD_FIELDS.current]: current, [PASSWORD_FIELDS.next]: next }),

  uploadAvatar: (file) => {
    const fd = new FormData();
    fd.append("image", file);
    return api.post("/account/avatar", fd).then((r) => r.data.user);
  },

  // Sirf logged-in user ke apne orders (backend isi user tak seemit rakhta hai)
  myOrders: (params) =>
    api.get("/orders/mine", { params }).then((r) => ({
      items: list(r.data, ["orders", "items"]),
      total: r.data?.total ?? r.data?.totalCount,
      pages: r.data?.pages ?? r.data?.totalPages ?? 1,
    })),
  order: (id) => api.get(`/orders/${id}`).then((r) => r.data.order ?? r.data),
  cancelOrder: (id) => api.patch(`/orders/${id}/cancel`),

  wishlist: () => api.get("/wishlist").then((r) => list(r.data, ["products", "items"])),
  toggleWishlist: (productId) => api.post("/wishlist/toggle", { productId }),

  addAddress: (d) => api.post("/auth/addresses", d),
  updateAddress: (id, d) => api.patch(`/account/addresses/${id}`, d),
  deleteAddress: (id) => api.delete(`/auth/addresses/${id}`),
};
