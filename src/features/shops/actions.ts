"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireUser, requireAdmin, requireOwnShop } from "@/lib/auth/guards";
import { shopDetailsSchema } from "./schemas";
import { slugify } from "@/lib/utils/format";

export type ActionState = { error?: string; success?: string } | null;

async function uniqueSlug(base: string): Promise<string> {
  const admin = createAdminClient();
  const slug = slugify(base) || "shop";
  let candidate = slug;
  let suffix = 1;
  // Small, bounded loop -- shop creation is low-frequency, a handful of
  // round trips here is fine and far simpler than a DB-side uniqueness RPC.
  while (true) {
    const { data } = await admin.from("shops").select("id").eq("slug", candidate).maybeSingle();
    if (!data) return candidate;
    suffix += 1;
    candidate = `${slug}-${suffix}`;
  }
}

// Called from /onboarding/shop-details, after a plan was chosen in
// /onboarding/plan (see onboarding/actions.ts -> choosePlan, which sets
// profiles.pending_plan_id). One shop per owner in Phase 1 -- enforced here,
// not just in the UI.
export async function createShop(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { userId } = await requireUser();

  const admin = createAdminClient();
  const { data: existing } = await admin.from("shops").select("id").eq("owner_id", userId).maybeSingle();
  if (existing) return { error: "You already have a shop." };

  const { data: profileRow } = await admin
    .from("profiles")
    .select("pending_plan_id, pending_trial_started_at")
    .eq("id", userId)
    .single();
  if (!profileRow?.pending_plan_id) return { error: "Choose a plan first." };

  const { data: plan } = await admin
    .from("plans")
    .select("trial_days")
    .eq("id", profileRow.pending_plan_id)
    .single();
  if (!plan) return { error: "Selected plan no longer exists." };

  const parsed = shopDetailsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;

  const slug = await uniqueSlug(p.name);
  const trialStart = profileRow.pending_trial_started_at ? new Date(profileRow.pending_trial_started_at) : new Date();
  const trialEnd = new Date(trialStart.getTime() + plan.trial_days * 24 * 60 * 60 * 1000);

  const { data: shop, error } = await admin
    .from("shops")
    .insert({
      owner_id: userId,
      slug,
      name: p.name,
      logo_url: p.logoUrl || null,
      category: p.category || null,
      address: p.address || null,
      city: p.city || null,
      phone: p.phone || null,
      status: "pending",
      plan_id: profileRow.pending_plan_id,
    })
    .select("id")
    .single();
  if (error) return { error: error.message };

  const { error: subErr } = await admin.from("subscriptions").insert({
    shop_id: shop.id,
    plan_id: profileRow.pending_plan_id,
    status: "trialing",
    trial_ends_at: trialEnd.toISOString(),
  });
  if (subErr) return { error: subErr.message };

  await admin
    .from("profiles")
    .update({ role: "shop_owner", pending_plan_id: null, pending_trial_started_at: null })
    .eq("id", userId);

  redirect("/dashboard");
}

export async function updateShop(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { shop } = await requireOwnShop();
  const parsed = shopDetailsSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;

  const admin = createAdminClient();
  const { error } = await admin
    .from("shops")
    .update({
      name: p.name,
      logo_url: p.logoUrl || null,
      category: p.category || null,
      address: p.address || null,
      city: p.city || null,
      phone: p.phone || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", shop.id);
  if (error) return { error: error.message };

  revalidatePath("/dashboard/shop-page");
  revalidatePath(`/s/${shop.slug}`);
  return { success: "Shop updated." };
}

// ---- Admin actions ----

export async function setShopStatus(shopId: string, status: "active" | "suspended" | "hidden" | "pending"): Promise<void> {
  await requireAdmin();
  const admin = createAdminClient();
  await admin.from("shops").update({ status, updated_at: new Date().toISOString() }).eq("id", shopId);
  revalidatePath("/admin/shops");
}
