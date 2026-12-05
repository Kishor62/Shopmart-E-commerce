import { useState } from "react";
import { adminApi } from "../../../services/adminService";
import { getErrorMessage } from "../../../context/AuthContext";
import ResourcePage from "../../../components/dashboard/ResourcePage";
import { Badge } from "../../../components/dashboard/DashboardTable";
import { useToast } from "../../../components/dashboard/Feedback";
import { inr, rowId, titleCase } from "../../../components/dashboard/format";

// Inventory: stock ka number seedha table mein badlo, bahar click karte hi save ho jata hai.
function StockCell({ product }) {
  const toast = useToast();
  const [value, setValue] = useState(String(product.stock ?? 0));
  const [saved, setSaved] = useState(product.stock ?? 0);

  const commit = async () => {
    const next = Math.max(0, Math.floor(Number(value)));
    if (!Number.isFinite(next)) return setValue(String(saved));
    setValue(String(next));
    if (next === saved) return;
    try {
      await adminApi.products.update(rowId(product), { stock: next });
      setSaved(next);
      toast(`Stock ${next} kar diya`);
    } catch (e) {
      setValue(String(saved));
      toast(getErrorMessage(e), "error");
    }
  };

  const tone = saved <= 0 ? "red" : saved <= 10 ? "amber" : "green";
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min="0"
        aria-label="Stock"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => e.key === "Enter" && e.currentTarget.blur()}
        className="h-8 w-20 rounded-lg border border-slate-300 px-2 text-sm outline-none focus:border-indigo-600"
      />
      <Badge tone={tone}>{saved <= 0 ? "Out" : saved <= 10 ? "Low" : "OK"}</Badge>
    </div>
  );
}

export default function ProductList() {
  const columns = [
    {
      key: "title",
      label: "Product",
      render: (p) => (
        <div className="flex items-center gap-3">
          <img src={p.thumbnail} alt="" className="h-10 w-10 shrink-0 rounded-lg border border-slate-200 bg-slate-50 object-contain" />
          <div className="min-w-0">
            <p className="line-clamp-1 font-semibold text-slate-900">{p.title}</p>
            <p className="text-xs text-slate-400">{p.brand}</p>
          </div>
        </div>
      ),
    },
    { key: "category", label: "Category", render: (p) => titleCase(p.category) },
    {
      key: "price",
      label: "Price",
      render: (p) => (
        <div>
          <b>{inr(p.finalPrice ?? p.price)}</b>
          {p.discountPercentage > 0 && <span className="ml-1 text-xs text-emerald-600">{Math.round(p.discountPercentage)}% off</span>}
        </div>
      ),
    },
    { key: "stock", label: "Stock (inventory)", render: (p) => <StockCell key={`${rowId(p)}-${p.stock}`} product={p} /> },
  ];

  return (
    <ResourcePage
      title="Products"
      singular="Product"
      list={adminApi.products.list}
      remove={adminApi.products.remove}
      columns={columns}
      addTo="/admin/products/add"
      editTo={(p) => `/admin/products/edit/${rowId(p)}`}
      searchPlaceholder="Product search..."
    />
  );
}
