import { notFound } from "next/navigation";
import Link from "next/link";
import { getShopBySlug } from "@/features/shops/queries";
import { listActiveProducts } from "@/features/products/queries";
import { listShopBanners } from "@/features/banners/queries";
import { recordShopEvent } from "@/features/analytics/actions";
import { formatINR } from "@/lib/utils/format";
import { Card, CardContent } from "@/components/ui/card";
import { EnquiryButtons } from "@/components/shop/enquiry-buttons";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shop = await getShopBySlug(slug);
  return { title: shop?.name ?? "Shop" };
}

export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const shop = await getShopBySlug(slug);
  if (!shop || shop.status !== "active") notFound();

  const [products, banners] = await Promise.all([listActiveProducts(shop.id), listShopBanners(shop.id)]);
  await recordShopEvent(shop.id, "view");

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full bg-muted">
          {shop.logo_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={shop.logo_url} alt={shop.name} className="h-full w-full object-cover" />
          ) : null}
        </div>
        <div className="flex-1">
          <h1 className="text-2xl font-bold">{shop.name}</h1>
          <p className="text-muted-foreground">{[shop.category, shop.city].filter(Boolean).join(" · ")}</p>
          {shop.address ? <p className="text-sm text-muted-foreground">{shop.address}</p> : null}
        </div>
        <div className="w-full sm:w-64">
          <EnquiryButtons shopId={shop.id} shopName={shop.name} phone={shop.phone} />
        </div>
      </div>

      {banners.length > 0 ? (
        <div className="mb-6 grid gap-3 sm:grid-cols-2">
          {banners.map((b) => (
            <a key={b.id} href={b.link_url ?? "#"} className="block overflow-hidden rounded-xl">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={b.image_url} alt="" className="h-32 w-full object-cover" />
            </a>
          ))}
        </div>
      ) : null}

      <h2 className="mb-4 text-lg font-semibold">Products</h2>
      {products.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No products listed yet.</CardContent></Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => (
            <Link key={p.id} href={`/s/${shop.slug}/p/${p.id}`}>
              <Card className="h-full transition-shadow hover:shadow-card">
                <div className="aspect-square overflow-hidden rounded-t-xl bg-muted">
                  {p.images[0] ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.images[0].url} alt={p.name} className="h-full w-full object-cover" />
                  ) : null}
                </div>
                <CardContent className="p-3">
                  <p className="line-clamp-1 font-medium">{p.name}</p>
                  <p className="font-semibold text-primary">{formatINR(p.price)}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
