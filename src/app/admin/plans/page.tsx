import { createAdminClient } from "@/lib/supabase/admin";
import { Card, CardContent } from "@/components/ui/card";
import { PlanEditForm } from "@/components/admin/plan-edit-form";
import type { Plan } from "@/lib/config/plan-limits";

export const metadata = { title: "Plans · Admin" };
export const dynamic = "force-dynamic";

export default async function AdminPlansPage() {
  // Lists ALL plans (not just active ones, unlike listActivePlans) -- admin
  // needs to see and re-enable a disabled plan too.
  const admin = createAdminClient();
  const { data } = await admin.from("plans").select("id, name, price_paise, trial_days, limits, is_active").order("sort_order");
  const plans = (data ?? []) as Plan[];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Plans</h1>
      {plans.map((plan) => (
        <Card key={plan.id}>
          <CardContent className="p-6">
            <PlanEditForm plan={plan} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
