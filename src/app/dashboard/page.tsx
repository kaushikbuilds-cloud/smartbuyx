import Link from "next/link";
import { requireOwnShop } from "@/lib/auth/guards";
import { getPlan } from "@/features/plans/queries";
import { listShopProducts } from "@/features/products/queries";
import { canUseAnalytics } from "@/features/plans/limits";
import { getShopAnalytics } from "@/features/analytics/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Dashboard" };
export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { shop } = await requireOwnShop();
  const [plan, products, hasAnalytics] = await Promise.all([
    shop.plan_id ? getPlan(shop.plan_id) : null,
    listShopProducts(shop.id),
    shop.plan_id ? canUseAnalytics(shop.id) : false,
  ]);
  const analytics = hasAnalytics ? await getShopAnalytics(shop.id) : null;

  return (
    <div className="space-y-6">
      {shop.status === "pending" ? (
        <Card className="border-amber-300 bg-amber-50 dark:bg-amber-900/20">
          <CardContent className="p-4 text-sm">
            Your shop is awaiting admin approval. It won&apos;t be visible to customers until then.
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Products</p><p className="text-2xl font-bold">{products.length}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Plan</p><p className="text-2xl font-bold">{plan?.name ?? "—"}</p></CardContent></Card>
        <Card><CardContent className="p-4"><p className="text-sm text-muted-foreground">Views (30d)</p><p className="text-2xl font-bold">{analytics?.views ?? "—"}</p></CardContent></Card>
      </div>

      {analytics ? (
        <Card>
          <CardContent className="p-4">
            <h2 className="mb-2 font-semibold">Last 30 days</h2>
            <p className="text-sm text-muted-foreground">{analytics.views} views · {analytics.clicks} product clicks · {analytics.enquiries} enquiries</p>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="p-4 text-sm text-muted-foreground">
            Analytics isn&apos;t included on your current plan.{" "}
            <Link href="/dashboard/billing" className="text-primary underline">Upgrade</Link> to unlock it.
          </CardContent>
        </Card>
      )}

      <div className="flex gap-3">
        <Button variant="gradient" asChild><Link href="/dashboard/products/new">Add a product</Link></Button>
        <Button variant="outline" asChild><Link href={`/s/${shop.slug}`} target="_blank">View shop page</Link></Button>
      </div>
    </div>
  );
}
