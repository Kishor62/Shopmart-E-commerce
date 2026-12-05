import { rowId } from "./format";

const TONES = {
  slate: "bg-slate-100 text-slate-600",
  green: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  red: "bg-rose-100 text-rose-700",
  blue: "bg-sky-100 text-sky-700",
  indigo: "bg-indigo-100 text-indigo-700",
};

export const ORDER_TONE = {
  pending: "amber",
  confirmed: "blue",
  shipped: "indigo",
  delivered: "green",
  cancelled: "red",
};

export function Badge({ children, tone = "slate" }) {
  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-bold capitalize ${TONES[tone] || TONES.slate}`}
    >
      {children}
    </span>
  );
}

// columns: [{ key, label, render?(row, ctx), className? }]
export default function DataTable({
  columns,
  rows,
  loading,
  ctx,
  emptyText = "Abhi kuch nahi hai",
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
            {columns.map((c) => (
              <th
                key={c.key || c.label}
                className={`px-4 py-3 font-bold ${c.className || ""}`}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {loading &&
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`sk${i}`}>
                {columns.map((c) => (
                  <td key={c.key || c.label} className="px-4 py-4">
                    <div className="h-4 w-full max-w-[140px] animate-pulse rounded bg-slate-100" />
                  </td>
                ))}
              </tr>
            ))}

          {!loading && rows.length === 0 && (
            <tr>
              <td
                colSpan={columns.length}
                className="px-4 py-12 text-center text-slate-400"
              >
                {emptyText}
              </td>
            </tr>
          )}

          {!loading &&
            rows.map((row, i) => (
              <tr key={rowId(row) ?? i} className="hover:bg-slate-50">
                {columns.map((c) => (
                  <td
                    key={c.key || c.label}
                    className={`px-4 py-3 align-middle text-slate-700 ${c.className || ""}`}
                  >
                    {c.render ? c.render(row, ctx) : (row[c.key] ?? "—")}
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  );
}
