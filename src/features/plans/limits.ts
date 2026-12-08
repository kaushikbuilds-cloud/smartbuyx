import { createAdminClient } from "@/lib/supabase/admin";
import { getPlan } from "./queries";

export type LimitCheck = { ok: true } | { ok: false; reason: string };

// Called server-side before any write that a plan caps -- never trust a
// client-side disabled button alone, since a seller could still hit the
// server action directly.
export async function checkProductLimit(shopId: string): Promise<LimitCheck> {
  const admin = createAdminClient();
  const { data: shop } = await admin.from("shops").select("plan_id").eq("id", shopId).maybeSingle();
  if (!shop?.plan_id) return { ok: false, reason: "This shop has no active plan." };

  const plan = await getPlan(shop.plan_id);
  if (!plan) return { ok: false, reason: "This shop's plan could not be found." };

  const max = plan.limits.max_products;
  if (max === null) return { ok: true };

  const { count } = await admin
    .from("products")
    .select("id", { count: "exact", head: true })
    .eq("shop_id", shopId);

  if ((count ?? 0) >= max) {
    return { ok: false, reason: `Your ${plan.name} plan allows up to ${max} products. Upgrade to add more.` };
  }
  return { ok: true };
}

export async function checkBannerLimit(shopId: string): Promise<LimitCheck> {
  const admin = createAdminClient();
  const { data: shop } = await admin.from("shops").select("plan_id").eq("id", shopId).maybeSingle();
  if (!shop?.plan_id) return { ok: false, reason: "This shop has no active plan." };

  const plan = await getPlan(shop.plan_id);
  if (!plan) return { ok: false, reason: "This shop's plan could not be found." };

  const { count } = await admin
    .from("banners")
    .select("id", { count: "exact", head: true })
    .eq("shop_id", shopId);

  if ((count ?? 0) >= plan.limits.max_banners) {
    return { ok: false, reason: `Your ${plan.name} plan allows up to ${plan.limits.max_banners} banner(s). Upgrade to add more.` };
  }
  return { ok: true };
}

export async function canUseAnalytics(shopId: string): Promise<boolean> {
  const admin = createAdminClient();
  const { data: shop } = await admin.from("shops").select("plan_id").eq("id", shopId).maybeSingle();
  if (!shop?.plan_id) return false;
  const plan = await getPlan(shop.plan_id);
  return plan ? plan.limits.analytics !== "none" : false;
}
