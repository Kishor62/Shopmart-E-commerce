export const inr = (n) => `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export const fmtDateTime = (d) =>
  d
    ? new Date(d).toLocaleString("en-IN", { day: "numeric", month: "short", year: "numeric", hour: "numeric", minute: "2-digit" })
    : "—";

export const titleCase = (s = "") => String(s).replace(/[-_]/g, " ").replace(/\b\w/g, (m) => m.toUpperCase());

// Har row ki unique id (backend id / _id / slug, jo bhi ho)
export const rowId = (r) => r?.id ?? r?._id ?? r?.slug;

// ISO date -> <input type="datetime-local"> value
export const toLocalInput = (d) => {
  if (!d) return "";
  const dt = new Date(d);
  return new Date(dt.getTime() - dt.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
};

// Chart ke liye data: array [{label|date|name, value|total|revenue|count}] ya object {pending: 3} dono chalenge
export const toSeries = (src) => {
  if (!src) return [];
  if (Array.isArray(src)) {
    return src.map((x) => {
      if (x === null || typeof x !== "object") return { label: String(x), value: 0 };
      const label = x.label ?? x.date ?? x.name ?? x.title ?? x.category ?? x.status ?? x._id ?? "";
      const value = x.value ?? x.total ?? x.revenue ?? x.count ?? x.sales ?? x.orders ?? 0;
      return { label: typeof label === "object" ? "" : String(label), value: Number(value) || 0 };
    });
  }
  if (typeof src === "object") return Object.entries(src).map(([label, value]) => ({ label, value: Number(value) || 0 }));
  return [];
};

// ---------------- Orders ----------------
// Order ke fields ka naam backend ke hisaab se alag ho sakta hai, isliye sab yahin ek jagah hain.
// Aapke Order model mein naam alag hon to sirf yahin badlo.
export const ORDER_STATUSES = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
export const TIMELINE = ["pending", "confirmed", "shipped", "delivered"];

export const orderTotal = (o) => o.total ?? o.totalAmount ?? o.totalPrice ?? o.amount ?? 0;
export const orderCustomer = (o) =>
  o.userName ?? o.user?.name ?? o.customer?.name ?? o.shippingAddress?.name ?? o.shipping?.name ?? "Guest";
export const orderNo = (o) => `#${String(o.orderNumber ?? o.id ?? o._id ?? "").slice(-6).toUpperCase()}`;
export const orderItems = (o) => o.items ?? o.orderItems ?? [];
export const orderAddress = (o) => o.shippingAddress ?? o.address ?? o.shipping ?? null;

export const itemName = (i) => i.name ?? i.title ?? i.product?.title ?? i.product?.name ?? "Product";
export const itemImage = (i) => i.image ?? i.thumbnail ?? i.product?.thumbnail ?? "";
export const itemQty = (i) => i.quantity ?? i.qty ?? 1;
export const itemPrice = (i) => i.price ?? i.finalPrice ?? 0;
export const itemProductId = (i) => (i.product && typeof i.product === "object" ? rowId(i.product) : i.product) ?? i.productId ?? i.id;

export const orderPayment = (o) => {
  const raw = o.paymentStatus ?? o.payment?.status ?? (o.isPaid === true ? "paid" : o.isPaid === false ? "unpaid" : null);
  const method = o.paymentMethod ?? o.payment?.method ?? "";
  return { status: raw ? String(raw) : "—", method: String(method) };
};
export const paymentTone = (s = "") => {
  if (/fail|refund/i.test(s)) return "red";
  if (/^(paid|success|captured|completed)/i.test(s)) return "green";
  return "amber";
};

// Address object ko lines mein badlo (field ke naam alag hon tab bhi)
export const addressLines = (a) => {
  if (!a) return [];
  const line1 = a.line1 ?? a.addressLine1 ?? a.street ?? a.address;
  const line2 = a.line2 ?? a.addressLine2 ?? a.landmark;
  const city = [a.city, a.state].filter(Boolean).join(", ");
  const pin = a.pincode ?? a.zip ?? a.postalCode;
  return [a.name ?? a.fullName, line1, line2, [city, pin].filter(Boolean).join(" - "), a.phone ?? a.mobile].filter(Boolean);
};
