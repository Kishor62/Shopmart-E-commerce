import { adminApi } from "../../../services/adminService";
import ResourcePage from "../../../components/dashboard/ResourcePage";

const EMPTY = { name: "", slug: "", image: "" };

const slugify = (s) =>
  String(s || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export default function CategoryList() {
  const columns = [
    {
      key: "name",
      label: "Category",
      render: (c) => (
        <div className="flex items-center gap-3">
          {c.image ? (
            <img src={c.image} alt="" className="h-10 w-10 rounded-lg border border-slate-200 object-cover" />
          ) : (
            <div className="h-10 w-10 rounded-lg bg-slate-100" />
          )}
          <span className="font-semibold text-slate-900">{c.name}</span>
        </div>
      ),
    },
    { key: "slug", label: "Slug", render: (c) => <code className="text-xs text-slate-500">{c.slug}</code> },
    { key: "count", label: "Products", render: (c) => c.productCount ?? c.count ?? "—" },
  ];

  const fields = [
    { name: "name", label: "Name *", required: true },
    { name: "slug", label: "Slug (khali chhodo to naam se ban jayega)", placeholder: "mobile-phones" },
    { name: "image", label: "Image", type: "image" },
  ];

  return (
    <ResourcePage
      title="Categories"
      singular="Category"
      list={adminApi.categories.list}
      create={adminApi.categories.create}
      update={adminApi.categories.update}
      remove={adminApi.categories.remove}
      columns={columns}
      fields={fields}
      emptyForm={EMPTY}
      searchPlaceholder="Category search..."
      toForm={(c) => ({ ...EMPTY, ...c })}
      toPayload={(f) => ({ name: f.name, slug: f.slug?.trim() ? slugify(f.slug) : slugify(f.name), image: f.image })}
    />
  );
}
