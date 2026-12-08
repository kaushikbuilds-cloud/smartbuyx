import { createAdminClient } from "@/lib/supabase/admin";
import type { Plan } from "@/lib/config/plan-limits";

export async function listActivePlans(): Promise<Plan[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("plans")
    .select("id, name, price_paise, trial_days, limits, is_active")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });
  return (data ?? []) as Plan[];
}

export async function getPlan(planId: string): Promise<Plan | null> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("plans")
    .select("id, name, price_paise, trial_days, limits, is_active")
    .eq("id", planId)
    .maybeSingle();
  return (data as Plan | null) ?? null;
}
