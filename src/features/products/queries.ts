import { createAdminClient } from "@/lib/supabase/admin";
import type { Product } from "./types";

const PRODUCT_COLS = "id, shop_id, name, description, price, images, category, stock, active, created_at, updated_at";

export async function listShopProducts(shopId: string): Promise<Product[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("products")
    .select(PRODUCT_COLS)
    .eq("shop_id", shopId)
    .order("created_at", { ascending: false });
  return (data ?? []) as Product[];
}

// Public storefront listing -- active products only.
export async function listActiveProducts(shopId: string): Promise<Product[]> {
  const admin = createAdminClient();
  const { data } = await admin
    .from("products")
    .select(PRODUCT_COLS)
    .eq("shop_id", shopId)
    .eq("active", true)
    .order("created_at", { ascending: false });
  return (data ?? []) as Product[];
}

export async function getProduct(id: string): Promise<Product | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("products").select(PRODUCT_COLS).eq("id", id).maybeSingle();
  return (data as Product | null) ?? null;
}

export async function getOwnedProduct(shopId: string, id: string): Promise<Product | null> {
  const admin = createAdminClient();
  const { data } = await admin.from("products").select(PRODUCT_COLS).eq("id", id).eq("shop_id", shopId).maybeSingle();
  return (data as Product | null) ?? null;
}
