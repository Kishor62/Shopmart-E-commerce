import { adminApi } from "../../../services/adminService";
import ResourcePage from "../../../components/dashboard/ResourcePage";
import { Badge } from "../../../components/dashboard/DashboardTable";
import { fmtDate, inr, toLocalInput } from "../../../components/dashboard/format";

const EMPTY = {
  code: "",
  type: "percent",
  value: "",
  minOrder: 0,
  maxDiscount: "",
  usageLimit: "",
  expiresAt: "",
  isActive: true,
};

export default function CouponList() {
  const columns = [
    { key: "code", label: "Code", render: (c) => <span className="rounded bg-slate-100 px-2 py-1 font-mono text-xs font-bold text-slate-800">{c.code}</span> },
    { key: "value", label: "Discount", render: (c) => <b>{c.type === "flat" ? inr(c.value) : `${c.value}%`}</b> },
    { key: "minOrder", label: "Min order", render: (c) => (c.minOrder ? inr(c.minOrder) : "—") },
    { key: "used", label: "Used", render: (c) => `${c.usedCount ?? 0}${c.usageLimit ? ` / ${c.usageLimit}` : ""}` },
    { key: "expiresAt", label: "Expires", render: (c) => fmtDate(c.expiresAt) },
    {
      key: "status",
      label: "Status",
      render: (c) => {
        if (!c.isActive) return <Badge>Hidden</Badge>;
        if (c.expiresAt && new Date(c.expiresAt) < new Date()) return <Badge tone="red">Expired</Badge>;
        return <Badge tone="green">Live</Badge>;
      },
    },
  ];

  const fields = [
    { name: "code", label: "Code *", required: true, placeholder: "DIWALI20" },
    {
      name: "type",
      label: "Type",
      type: "select",
      options: [
        { value: "percent", label: "Percent (%)" },
        { value: "flat", label: "Flat (₹)" },
      ],
    },
    { name: "value", label: "Value *", type: "number", min: 0, step: "any", required: true },
    { name: "minOrder", label: "Min order (₹)", type: "number", min: 0 },
    { name: "maxDiscount", label: "Max discount (₹, percent ke liye)", type: "number", min: 0 },
    { name: "usageLimit", label: "Kitni baar use ho sakta hai", type: "number", min: 0 },
    { name: "expiresAt", label: "Expires", type: "datetime-local", full: true },
    { name: "isActive", label: "Active", type: "checkbox" },
  ];

  const num = (v) => (v === "" || v === null || v === undefined ? undefined : Number(v));

  return (
    <ResourcePage
      title="Coupons"
      singular="Coupon"
      list={adminApi.coupons.list}
      create={adminApi.coupons.create}
      update={adminApi.coupons.update}
      remove={adminApi.coupons.remove}
      columns={columns}
      fields={fields}
      emptyForm={EMPTY}
      searchPlaceholder="Coupon code..."
      toForm={(c) => ({ ...EMPTY, ...c, expiresAt: toLocalInput(c.expiresAt) })}
      toPayload={(f) => ({
        code: String(f.code).trim().toUpperCase(),
        type: f.type || "percent",
        value: Number(f.value),
        minOrder: num(f.minOrder) ?? 0,
        maxDiscount: num(f.maxDiscount),
        usageLimit: num(f.usageLimit),
        expiresAt: f.expiresAt ? new Date(f.expiresAt).toISOString() : null,
        isActive: !!f.isActive,
      })}
    />
  );
}
