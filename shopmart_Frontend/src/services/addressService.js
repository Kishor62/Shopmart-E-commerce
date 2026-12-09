// Saved addresses (login zaroori) + map/pincode lookup (backend ke /geo proxy se).
import { api } from "../api";

const asList = (r) => (Array.isArray(r.data?.addresses) ? r.data.addresses : []);

export const addressApi = {
  list: () => api.get("/addresses").then(asList),
  create: (d) => api.post("/addresses", d).then((r) => ({ address: r.data.address, addresses: asList(r) })),
  update: (id, d) => api.put(`/addresses/${id}`, d).then((r) => ({ address: r.data.address, addresses: asList(r) })),
  remove: (id) => api.delete(`/addresses/${id}`).then(asList),
  setDefault: (id) => api.patch(`/addresses/${id}/default`).then(asList),
};

export const geoApi = {
  search: (q, signal) => api.get("/geo/search", { params: { q }, signal }).then((r) => r.data.results || []),
  reverse: (lat, lon, signal) => api.get("/geo/reverse", { params: { lat, lon }, signal }).then((r) => r.data.result),
  pincode: (pin, signal) => api.get(`/geo/pincode/${pin}`, { signal }).then((r) => r.data),
};

// Address ko ek line mein
export const formatAddress = (a = {}) =>
  [a.houseNumber, a.street, a.locality, a.landmark && `Near ${a.landmark}`, a.city, a.state, a.pincode].filter(Boolean).join(", ");

// Navbar ke liye chhota naam: "Danapur - 801109"
export const shortLocation = (a) => {
  if (!a) return "";
  const place = a.locality || a.city || "";
  return [place, a.pincode].filter(Boolean).join(" - ");
};
