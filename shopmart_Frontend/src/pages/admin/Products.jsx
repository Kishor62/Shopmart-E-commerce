import { adminApi } from "../../services/adminService";
import ResourcePage from "../../components/admin/ResourcePage";
import { Badge } from "../../components/admin/DataTable";
import { inr, titleCase } from "../../components/admin/format";
import useCategories from "../../hooks/useCategories";

const EMPTY = {
  title: "",
  brand: "",
  category: "",
  price: "",
  discountPercentage: 0,
  stock: 0,
  thumbnail: "",
  description: "",
  tags: "",
};

export default function Products() {
  const categories = useCategories();
  const catOptions = (categories || []).map((c) => ({ value: c.slug, label: c.name }));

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
    {
      key: "stock",
      label: "Stock",
      render: (p) => (p.stock <= 0 ? <Badge tone="red">Out</Badge> : p.stock <= 10 ? <Badge tone="amber">{p.stock} left</Badge> : <Badge tone="green">{p.stock}</Badge>),
    },
  ];

  const fields = [
    { name: "title", label: "Title *", required: true, full: true },
    { name: "brand", label: "Brand" },
    { name: "category", label: "Category *", type: "select", required: true, options: catOptions },
    { name: "price", label: "MRP / Price (₹) *", type: "number", min: 0, step: "any", required: true },
    { name: "discountPercentage", label: "Discount (%)", type: "number", min: 0, max: 100, step: "any" },
    { name: "stock", label: "Stock", type: "number", min: 0 },
    { name: "tags", label: "Tags (comma se alag)", placeholder: "new-launches, diwali" },
    { name: "thumbnail", label: "Product image", type: "image", required: true },
    { name: "description", label: "Description", type: "textarea" },
  ];

  return (
    <ResourcePage
      title="Products"
      singular="Product"
      list={adminApi.products.list}
      create={adminApi.products.create}
      update={adminApi.products.update}
      remove={adminApi.products.remove}
      columns={columns}
      fields={fields}
      emptyForm={EMPTY}
      searchPlaceholder="Product search..."
      toForm={(p) => ({ ...EMPTY, ...p, tags: Array.isArray(p.tags) ? p.tags.join(", ") : p.tags || "" })}
      toPayload={(f) => ({
        title: f.title,
        brand: f.brand,
        category: f.category,
        price: Number(f.price),
        discountPercentage: Number(f.discountPercentage) || 0,
        stock: Number(f.stock) || 0,
        thumbnail: f.thumbnail,
        images: f.thumbnail ? [f.thumbnail] : [],
        description: f.description,
        tags: String(f.tags || "")
          .split(",")
          .map((t) => t.trim().toLowerCase())
          .filter(Boolean),
      })}
    />
  );
}
