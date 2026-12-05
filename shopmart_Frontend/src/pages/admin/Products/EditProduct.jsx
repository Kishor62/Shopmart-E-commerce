import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { adminApi } from "../../../services/adminService";
import { getErrorMessage } from "../../../context/AuthContext";
import { ErrorNote, Loader, PageHeader } from "../../../components/dashboard/DashboardCard";
import ProductForm from "../../../components/dashboard/ProductForm";
import { useToast } from "../../../components/dashboard/Feedback";

export default function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setProduct(null);
    adminApi.products.get(id).then(setProduct).catch((e) => setError(getErrorMessage(e)));
  }, [id]);

  const submit = async (payload) => {
    await adminApi.products.update(id, payload); // PATCH /products/:id
    toast("Product update ho gaya");
    navigate("/admin/products");
  };

  return (
    <div className="mx-auto max-w-3xl">
      <Link to="/admin/products" className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-indigo-600">
        <ArrowLeft size={16} /> Saare products
      </Link>
      <PageHeader title="Product edit karo" />
      <ErrorNote>{error}</ErrorNote>
      {!product && !error && <Loader />}
      {product && <ProductForm key={id} initial={product} submitLabel="Changes save karo" onSubmit={submit} />}
    </div>
  );
}
