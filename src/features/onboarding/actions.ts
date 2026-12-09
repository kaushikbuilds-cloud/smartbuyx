"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/auth/guards";
import { getPlan } from "@/features/plans/queries";

export type ActionState = { error?: string } | null;

// Records the chosen plan + trial start on the profile. The real
// subscriptions row (and the shop it belongs to) isn't created until
// createShop() runs next in /onboarding/shop-details -- a shop and its
// subscription are created together so one never exists without the other.
//
// No payment happens here -- PayU has no self-serve recurring-subscription
// object to create up front, so Phase 1 just starts the trial clock. The
// first real charge happens when the shop owner pays via /dashboard/billing
// (see features/billing/), either once the trial ends or whenever they
// choose to renew early.
export async function choosePlan(planId: string): Promise<ActionState> {
  const { userId } = await requireUser();

  const plan = await getPlan(planId);
  if (!plan) return { error: "Unknown plan." };

  const admin = createAdminClient();
  const { data: existingShop } = await admin.from("shops").select("id").eq("owner_id", userId).maybeSingle();
  if (existingShop) return { error: "You already have a shop." };

  const { error } = await admin
    .from("profiles")
    .update({ pending_plan_id: planId, pending_trial_started_at: new Date().toISOString() })
    .eq("id", userId);
  if (error) return { error: error.message };

  redirect("/onboarding/shop-details");
}
