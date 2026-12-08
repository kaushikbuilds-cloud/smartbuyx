import { createAdminClient } from "@/lib/supabase/admin";

export type Banner = { id: string; shop_id: string; image_url: string; link_url: string | null; position: number };

export async function listShopBanners(shopId: string): Promise<Banner[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("banners")
    .select("id, shop_id, image_url, link_url, position")
    .eq("shop_id", shopId)
    .order("position", { ascending: true });
  return data ?? [];
}
