// Admin panel ke saare API calls ek hi jagah.
// Backend ke route alag hon to sirf yahan ke path badlo, pages ko chhune ki zaroorat nahi.
import { api } from "../api";

// Backend list ko { products: [...] } ya { items: [...] } ya seedha [...] bhej sakta hai, teeno chalte hain
const unwrapList = (data, keys) => {
  if (Array.isArray(data)) return data;
  for (const k of keys) if (Array.isArray(data?.[k])) return data[k];
  return [];
};

const listOf = (path, keys) => (params) =>
  api.get(path, { params }).then((r) => ({
    items: unwrapList(r.data, keys),
    pages: r.data?.pages ?? r.data?.totalPages ?? 1,
    total: r.data?.total ?? r.data?.totalCount,
  }));

const crud = (path) => ({
  create: (d) => api.post(path, d),
  update: (id, d) => api.patch(`${path}/${id}`, d),
  remove: (id) => api.delete(`${path}/${id}`),
});

export const adminApi = {
  // { revenue, orders, customers, products, salesByDay, ordersByStatus, topProducts, topCategories }
  stats: (params) => api.get("/admin/stats", { params }).then((r) => r.data.stats ?? r.data),

  // Ye paths aapke backend routes/index.js ke asli routes se milaye gaye hain:
  orders: {
    list: listOf("/orders", ["orders", "items"]), // GET /orders (admin)
    setStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }), // PATCH /orders/:id/status
  },
  users: {
    list: listOf("/admin/users", ["users", "customers", "items"]),
    get: (id) => api.get(`/admin/users/${id}`).then((r) => r.data),
    setRole: (id, role) => api.patch(`/admin/users/${id}`, { role }),
    remove: (id) => api.delete(`/admin/users/${id}`),
  },
  products: {
    list: listOf("/products", ["products", "items"]),
    get: (id) => api.get(`/products/${id}`).then((r) => r.data.product ?? r.data),
    ...crud("/products"), // POST /products, PATCH/DELETE /products/:id
  },
  categories: {
    list: listOf("/categories", ["categories", "items"]),
    create: (d) => api.post("/categories", d), // pehle se hai
    update: (id, d) => api.patch(`/admin/categories/${id}`, d), // naya
    remove: (id) => api.delete(`/admin/categories/${id}`), // naya
  },
  coupons: {
    list: listOf("/admin/coupons", ["coupons", "items"]),
    ...crud("/admin/coupons"),
  },
  settings: {
    get: () => api.get("/admin/settings").then((r) => r.data.settings ?? r.data),
    save: (d) => api.patch("/admin/settings", d),
  },
};
