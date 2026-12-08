import { ProductForm } from "@/components/shop/product-form";
import { createProduct } from "@/features/products/actions";

export const metadata = { title: "Add product" };
export const dynamic = "force-dynamic";

export default function NewProductPage() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Add a product</h1>
      <ProductForm action={createProduct} submitLabel="Add product" />
    </div>
  );
}
