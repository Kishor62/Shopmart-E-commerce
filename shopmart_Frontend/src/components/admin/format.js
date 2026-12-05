export const inr = (n) =>
  `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

export const fmtDate = (d) =>
  d
    ? new Date(d).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "—";

export const titleCase = (s = "") =>
  String(s)
    .replace(/[-_]/g, " ")
    .replace(/\b\w/g, (m) => m.toUpperCase());

// Har row ki unique id (backend id / _id / slug, jo bhi ho)
export const rowId = (r) => r?.id ?? r?._id ?? r?.slug;

// ISO date -> <input type="datetime-local"> value
export const toLocalInput = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  return new Date(dt.getTime() - dt.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 16);
};

// Chart ke liye data: array [{label|date|name, value|total|revenue|count}] ya object {pending: 3, shipped: 5} dono chalenge
export const toSeries = (src) => {
  if (!src) return [];
  if (Array.isArray(src)) {
    return src.map((x) => {
      if (x === null || typeof x !== "object")
        return { label: String(x), value: 0 };
      const label =
        x.label ??
        x.date ??
        x.name ??
        x.title ??
        x.category ??
        x.status ??
        x._id ??
        "";
      const value =
        x.value ?? x.total ?? x.revenue ?? x.count ?? x.sales ?? x.orders ?? 0;
      return {
        label: typeof label === "object" ? "" : String(label),
        value: Number(value) || 0,
      };
    });
  }
  if (typeof src === "object")
    return Object.entries(src).map(([label, value]) => ({
      label,
      value: Number(value) || 0,
    }));
  return [];
};

// Order ke fields ka naam backend ke hisaab se alag ho sakta hai
export const orderTotal = (o) =>
  o.total ?? o.totalAmount ?? o.totalPrice ?? o.amount ?? 0;
export const orderCustomer = (o) =>
  o.userName ??
  o.user?.name ??
  o.customer?.name ??
  o.shipping?.name ??
  o.shippingAddress?.name ??
  "Guest";
export const orderNo = (o) =>
  `#${String(o.orderNumber ?? o.id ?? o._id ?? "")
    .slice(-6)
    .toUpperCase()}`;

export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
];
