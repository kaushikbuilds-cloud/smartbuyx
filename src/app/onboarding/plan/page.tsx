import { Check } from "lucide-react";
import { listActivePlans } from "@/features/plans/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { formatINR } from "@/lib/utils/format";
import { choosePlan } from "@/features/onboarding/actions";

export const metadata = { title: "Choose a plan" };
export const dynamic = "force-dynamic";

export default async function ChoosePlanPage() {
  const plans = await listActivePlans();

  return (
    <div className="container mx-auto max-w-5xl px-4 py-12">
      <h1 className="mb-2 text-center text-2xl font-bold">Choose a plan</h1>
      <p className="mb-8 text-center text-muted-foreground">Every plan starts with a free trial — cancel anytime before it ends.</p>

      <div className="grid gap-6 md:grid-cols-3">
        {plans.map((plan) => (
          <Card key={plan.id} className="flex flex-col">
            <CardContent className="flex flex-1 flex-col p-6">
              <h2 className="text-lg font-semibold">{plan.name}</h2>
              <p className="mt-2 text-3xl font-bold">
                {formatINR(plan.price_paise / 100)}<span className="text-sm font-normal text-muted-foreground">/mo</span>
              </p>
              <p className="text-xs text-muted-foreground">{plan.trial_days}-day free trial</p>

              <ul className="mt-6 flex-1 space-y-2 text-sm">
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> {plan.limits.max_products === null ? "Unlimited products" : `Up to ${plan.limits.max_products} products`}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> {plan.limits.custom_theme ? "Custom theme + logo" : "Standard template"}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> {plan.limits.analytics === "none" ? "No analytics" : plan.limits.analytics === "basic" ? "Views + clicks analytics" : "Full analytics dashboard"}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> {plan.limits.max_banners === 0 ? "No banners" : `${plan.limits.max_banners} banner(s)`}</li>
                <li className="flex items-center gap-2"><Check className="h-4 w-4 text-primary" /> {plan.limits.support_tier} support</li>
              </ul>

              <form action={async () => { "use server"; await choosePlan(plan.id); }}>
                <Button type="submit" variant="gradient" className="mt-6 w-full">Start free trial</Button>
              </form>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
