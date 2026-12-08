"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireAdmin } from "@/lib/auth/guards";
import type { PlanLimits } from "@/lib/config/plan-limits";

export async function updatePlan(
  planId: string,
  input: { name: string; pricePaise: number; trialDays: number; limits: PlanLimits; isActive: boolean }
): Promise<{ error?: string }> {
  await requireAdmin();
  const admin = createAdminClient();
  const { error } = await admin
    .from("plans")
    .update({
      name: input.name,
      price_paise: input.pricePaise,
      trial_days: input.trialDays,
      limits: input.limits,
      is_active: input.isActive,
    })
    .eq("id", planId);
  if (error) return { error: error.message };
  revalidatePath("/admin/plans");
  return {};
}

export async function resolveTicket(ticketId: string, status: "in_progress" | "resolved"): Promise<void> {
  await requireAdmin();
  const admin = createAdminClient();
  await admin.from("support_tickets").update({ status, updated_at: new Date().toISOString() }).eq("id", ticketId);
  revalidatePath("/admin/tickets");
}
