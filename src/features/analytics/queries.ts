import { createAdminClient } from "@/lib/supabase/admin";

export type ShopAnalytics = {
  views: number;
  clicks: number;
  enquiries: number;
  viewsByDay: { day: string; views: number }[];
};

// Gated by plan (analytics: "none" | "basic" | "full") -- the dashboard page
// checks canUseAnalytics() before calling this, not the other way round.
export async function getShopAnalytics(shopId: string, days = 30): Promise<ShopAnalytics> {
  const admin = createAdminClient();
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();

  const [{ data: events }, { count: enquiries }] = await Promise.all([
    admin.from("shop_events").select("kind, created_at").eq("shop_id", shopId).gte("created_at", since),
    admin.from("enquiries").select("id", { count: "exact", head: true }).eq("shop_id", shopId).gte("created_at", since),
  ]);

  const rows = events ?? [];
  const views = rows.filter((e) => e.kind === "view").length;
  const clicks = rows.filter((e) => e.kind === "click").length;

  const byDay = new Map<string, number>();
  for (const e of rows) {
    if (e.kind !== "view") continue;
    const day = e.created_at.slice(0, 10);
    byDay.set(day, (byDay.get(day) ?? 0) + 1);
  }
  const viewsByDay = [...byDay.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, v]) => ({ day, views: v }));

  return { views, clicks, enquiries: enquiries ?? 0, viewsByDay };
}
