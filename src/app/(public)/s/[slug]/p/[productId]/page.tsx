import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getShopBySlug } from "@/features/shops/queries";
import { getProduct } from "@/features/products/queries";
import { recordShopEvent } from "@/features/analytics/actions";
import { formatINR } from "@/lib/utils/format";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EnquiryButtons } from "@/components/shop/enquiry-buttons";

export async function generateMetadata({ params }: { params: Promise<{ slug: string; productId: string }> }) {
  const { productId } = await params;
  const product = await getProduct(productId);
  return { title: product?.name ?? "Product" };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string; productId: string }>;
}) {
  const { slug, productId } = await params;
  const [shop, product] = await Promise.all([getShopBySlug(slug), getProduct(productId)]);
  if (!shop || shop.status !== "active" || !product || product.shop_id !== shop.id || !product.active) notFound();

  await recordShopEvent(shop.id, "click", product.id);

  return (
    <div className="container mx-auto px-4 py-8">
      <Link href={`/s/${shop.slug}`} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> Back to {shop.name}
      </Link>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded-xl bg-muted">
          {product.images[0] ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={product.images[0].url} alt={product.name} className="h-full w-full object-cover" />
          ) : null}
        </div>

        <div>
          <h1 className="text-2xl font-bold">{product.name}</h1>
          <p className="mt-2 text-2xl font-bold text-primary">{formatINR(product.price)}</p>
          {product.stock <= 0 ? <Badge variant="destructive" className="mt-2">Out of stock</Badge> : null}
          {product.description ? <p className="mt-4 whitespace-pre-line text-muted-foreground">{product.description}</p> : null}

          <Card className="mt-6">
            <CardContent className="p-4">
              <EnquiryButtons shopId={shop.id} shopName={shop.name} phone={shop.phone} productName={product.name} productId={product.id} />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
