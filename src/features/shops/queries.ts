import { createAdminClient } from "@/lib/supabase/admin";
import type { Shop } from "./types";

const SHOP_COLS = "id, owner_id, slug, name, logo_url, category, address, city, phone, status, plan_id, theme, created_at, updated_at";

export async function getShopBySlug(slug: string): Promise<Shop | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("shops").select(SHOP_COLS).eq("slug", slug).maybeSingle();
  return (data as Shop | null) ?? null;
}

export async function getShopByOwner(ownerId: string): Promise<Shop | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("shops").select(SHOP_COLS).eq("owner_id", ownerId).maybeSingle();
  return (data as Shop | null) ?? null;
}

export type ShopSearchParams = {
  q?: string;
  category?: string;
  city?: string;
  limit?: number;
  offset?: number;
};

// Ranking: featured (premium plan) > boosted (pro plan) > normal (basic),
// via plans.limits.ranking_weight joined in, then newest first within a tier.
export async function searchShops(params: ShopSearchParams): Promise<Shop[]> {
  const admin = createAdminClient();
  let query = admin
    .from("shops")
    .select(`${SHOP_COLS}, plans!inner(limits)`)
    .eq("status", "active")
    .order("created_at", { ascending: false })
    .limit(params.limit ?? 24)
    .range(params.offset ?? 0, (params.offset ?? 0) + (params.limit ?? 24) - 1);

  if (params.q) query = query.ilike("name", `%${params.q}%`);
  if (params.category) query = query.eq("category", params.category);
  if (params.city) query = query.eq("city", params.city);

  const { data } = await query;
  const rows = (data ?? []) as unknown as (Shop & { plans: { limits: { ranking_weight: number } } })[];

  return rows
    .sort((a, b) => b.plans.limits.ranking_weight - a.plans.limits.ranking_weight)
    .map(({ plans: _plans, ...shop }) => shop as Shop);
}

export async function listCategories(): Promise<string[]> {
  const admin = createAdminClient();
  const { data } = await admin.from("shops").select("category").eq("status", "active").not("category", "is", null);
  return [...new Set((data ?? []).map((r) => r.category as string))].sort();
}
