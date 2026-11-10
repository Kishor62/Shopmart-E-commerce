// Cart totals. Same rule as the backend: free delivery at/above `freeShippingAbove`, else `shippingFee`.
const round2 = (n) => Math.round(n * 100) / 100;

export const inr = (n) =>
  `₹${Math.round(Number(n) || 0).toLocaleString("en-IN")}`;

export function computeTotals(
  items,
  { freeShippingAbove = 499, shippingFee = 49 } = {},
) {
  const live = items.filter((i) => !i.unavailable);

  const count = live.reduce((s, i) => s + i.quantity, 0);
  const mrpTotal = round2(
    live.reduce((s, i) => s + (i.mrp ?? i.price) * i.quantity, 0),
  );
  const total = round2(live.reduce((s, i) => s + i.price * i.quantity, 0));
  const discount = round2(Math.max(0, mrpTotal - total));
  const shipping =
    live.length === 0 || total >= freeShippingAbove ? 0 : shippingFee;

  return {
    lines: live.length, // number of different products
    count, // total pieces
    mrpTotal,
    total, // after discount, before delivery
    discount,
    shipping,
    orderTotal: round2(total + shipping),
  };
}
