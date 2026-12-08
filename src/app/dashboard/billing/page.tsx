import { createAdminClient } from "@/lib/supabase/admin";
import { requireOwnShop } from "@/lib/auth/guards";
import { getPlan, listActivePlans } from "@/features/plans/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils/format";

export const metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

export default async function BillingPage() {
  const { shop } = await requireOwnShop();
  const admin = createAdminClient();
  const [{ data: subscription }, currentPlan, plans] = await Promise.all([
    admin.from("subscriptions").select("*").eq("shop_id", shop.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    shop.plan_id ? getPlan(shop.plan_id) : null,
    listActivePlans(),
  ]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Billing</h1>

      <Card>
        <CardContent className="space-y-2 p-6">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{currentPlan?.name ?? "No plan"}</p>
            {subscription ? (
              <Badge variant={subscription.status === "active" || subscription.status === "trialing" ? "success" : "destructive"}>
                {subscription.status}
              </Badge>
            ) : null}
          </div>
          {currentPlan ? <p className="text-sm text-muted-foreground">{formatINR(currentPlan.price_paise / 100)}/month</p> : null}
          {subscription?.trial_ends_at ? (
            <p className="text-sm text-muted-foreground">Trial ends {new Date(subscription.trial_ends_at).toLocaleDateString("en-IN")}</p>
          ) : null}
          {subscription?.grace_until ? (
            <p className="text-sm text-destructive">Payment failed — your shop will be hidden after {new Date(subscription.grace_until).toLocaleDateString("en-IN")} unless payment succeeds.</p>
          ) : null}
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Plans</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Plan upgrades/downgrades via Razorpay Subscriptions are coming in Phase 2 — contact support to change your plan for now.
        </p>
        <div className="grid gap-4 sm:grid-cols-3">
          {plans.map((p) => (
            <Card key={p.id} className={p.id === shop.plan_id ? "border-primary" : undefined}>
              <CardContent className="p-4">
                <p className="font-semibold">{p.name}</p>
                <p className="text-xl font-bold">{formatINR(p.price_paise / 100)}<span className="text-sm font-normal text-muted-foreground">/mo</span></p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
