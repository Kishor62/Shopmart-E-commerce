import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { adminApi } from "../../../services/adminService";
import { PageHeader } from "../../../components/dashboard/DashboardCard";
import ProductForm from "../../../components/dashboard/ProductForm";
import { useToast } from "../../../components/dashboard/Feedback";

export default function AddProduct() {
  const navigate = useNavigate();
  const toast = useToast();

  const submit = async (payload) => {
    await adminApi.products.create(payload); // POST /products (admin only, backend par restrictTo("admin"))
    toast("Product add ho gaya");
    navigate("/admin/products");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/products" className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
        <ArrowLeft size={16} /> Saare products
      </Link>
      <PageHeader title="Naya product" />
      <ProductForm submitLabel="Product add karo" onSubmit={submit} />
    </div>
  );
}
