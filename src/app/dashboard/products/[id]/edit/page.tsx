import { notFound } from "next/navigation";
import { requireOwnShop } from "@/lib/auth/guards";
import { getOwnedProduct } from "@/features/products/queries";
import { updateProduct } from "@/features/products/actions";
import { ProductForm } from "@/components/shop/product-form";

export const metadata = { title: "Edit product" };
export const dynamic = "force-dynamic";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { shop } = await requireOwnShop();
  const product = await getOwnedProduct(shop.id, id);
  if (!product) notFound();

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Edit product</h1>
      <ProductForm action={updateProduct.bind(null, id)} product={product} />
    </div>
  );
}
