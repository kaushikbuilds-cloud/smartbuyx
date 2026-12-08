import { requireOwnShop } from "@/lib/auth/guards";
import { getPlan } from "@/features/plans/queries";
import { listShopBanners } from "@/features/banners/queries";
import { ShopDetailsForm } from "@/components/shop/shop-details-form";
import { updateShop } from "@/features/shops/actions";
import { BannerManager } from "@/components/shop/banner-manager";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Shop page" };
export const dynamic = "force-dynamic";

export default async function ShopPageSettings() {
  const { shop } = await requireOwnShop();
  const [plan, banners] = await Promise.all([shop.plan_id ? getPlan(shop.plan_id) : null, listShopBanners(shop.id)]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="mb-6 text-2xl font-bold">Shop details</h1>
        <ShopDetailsForm action={updateShop} shop={shop} submitLabel="Save changes" />
      </div>

      <div>
        <h2 className="mb-2 text-xl font-bold">Banners</h2>
        {plan && plan.limits.max_banners === 0 ? (
          <Card><CardContent className="p-4 text-sm text-muted-foreground">Banners aren&apos;t included on your current plan. Upgrade to add one.</CardContent></Card>
        ) : (
          <BannerManager banners={banners} maxBanners={plan?.limits.max_banners ?? 0} />
        )}
      </div>
    </div>
  );
}
