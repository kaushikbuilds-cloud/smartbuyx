"use server";

import { createAdminClient } from "@/lib/supabase/admin";

// Fire-and-forget from the public storefront -- no auth, anyone browsing can
// trigger a view/click event. Never throws into the page render if it fails.
export async function recordShopEvent(shopId: string, kind: "view" | "click", productId?: string): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin.from("shop_events").insert({ shop_id: shopId, kind, product_id: productId ?? null });
  } catch {
    // best-effort
  }
}

export async function recordEnquiry(shopId: string, channel: "whatsapp" | "call", productId?: string): Promise<void> {
  try {
    const admin = createAdminClient();
    await admin.from("enquiries").insert({ shop_id: shopId, channel, product_id: productId ?? null });
  } catch {
    // best-effort
  }
}
