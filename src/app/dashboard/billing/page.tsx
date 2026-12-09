import { createAdminClient } from "@/lib/supabase/admin";
import { requireOwnShop } from "@/lib/auth/guards";
import { getPlan, listActivePlans } from "@/features/plans/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/utils/format";
import { SubmitButton } from "@/components/shared/submit-button";
import { payNowAndRedirect } from "@/features/billing/actions";

export const metadata = { title: "Billing" };
export const dynamic = "force-dynamic";

const STATUS_BADGE = {
  trialing: "secondary",
  active: "success",
  past_due: "destructive",
  grace: "destructive",
  cancelled: "destructive",
} as const;

export default async function BillingPage({
  searchParams,
}: {
  searchParams: Promise<{ paid?: string }>;
}) {
  const { paid } = await searchParams;
  const { shop } = await requireOwnShop();
  const admin = createAdminClient();
  const [{ data: subscription }, currentPlan, plans] = await Promise.all([
    admin.from("subscriptions").select("*").eq("shop_id", shop.id).order("created_at", { ascending: false }).limit(1).maybeSingle(),
    shop.plan_id ? getPlan(shop.plan_id) : null,
    listActivePlans(),
  ]);

  const needsPayment = subscription && ["past_due", "grace", "cancelled"].includes(subscription.status);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Billing</h1>

      {paid === "1" ? (
        <Card className="border-emerald-300 bg-emerald-50 dark:bg-emerald-900/20">
          <CardContent className="p-4 text-sm">Payment received — your plan is active.</CardContent>
        </Card>
      ) : paid === "0" ? (
        <Card className="border-destructive/40 bg-destructive/10">
          <CardContent className="p-4 text-sm">Payment didn&apos;t go through. Please try again.</CardContent>
        </Card>
      ) : null}

      <Card>
        <CardContent className="space-y-2 p-6">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{currentPlan?.name ?? "No plan"}</p>
            {subscription ? (
              <Badge variant={STATUS_BADGE[subscription.status as keyof typeof STATUS_BADGE]}>{subscription.status}</Badge>
            ) : null}
          </div>
          {currentPlan ? <p className="text-sm text-muted-foreground">{formatINR(currentPlan.price_paise / 100)}/month</p> : null}
          {subscription?.status === "trialing" && subscription.trial_ends_at ? (
            <p className="text-sm text-muted-foreground">Trial ends {new Date(subscription.trial_ends_at).toLocaleDateString("en-IN")}</p>
          ) : null}
          {subscription?.status === "active" && subscription.current_period_end ? (
            <p className="text-sm text-muted-foreground">Renews {new Date(subscription.current_period_end).toLocaleDateString("en-IN")}</p>
          ) : null}
          {subscription?.grace_until ? (
            <p className="text-sm text-destructive">
              Payment due — your shop will be hidden after {new Date(subscription.grace_until).toLocaleDateString("en-IN")} unless payment succeeds.
            </p>
          ) : null}

          {needsPayment ? (
            <form action={payNowAndRedirect}>
              <SubmitButton variant="gradient">Pay now</SubmitButton>
            </form>
          ) : null}
        </CardContent>
      </Card>

      <div>
        <h2 className="mb-3 text-lg font-semibold">Plans</h2>
        <p className="mb-3 text-sm text-muted-foreground">
          Plan upgrades/downgrades aren&apos;t self-serve yet — contact support to change your plan for now.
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
