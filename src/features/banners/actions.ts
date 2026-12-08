"use server";

import { revalidatePath } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireOwnShop } from "@/lib/auth/guards";
import { checkBannerLimit } from "@/features/plans/limits";
import { z } from "zod";

const bannerSchema = z.object({
  imageUrl: z.string().url("A valid image URL is required"),
  linkUrl: z.string().url().optional().or(z.literal("")),
});

export async function addBanner(_prev: { error?: string } | null, formData: FormData) {
  const { shop } = await requireOwnShop();

  const limit = await checkBannerLimit(shop.id);
  if (!limit.ok) return { error: limit.reason };

  const parsed = bannerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const admin = createAdminClient();
  const { error } = await admin.from("banners").insert({
    shop_id: shop.id,
    image_url: parsed.data.imageUrl,
    link_url: parsed.data.linkUrl || null,
  });
  if (error) return { error: error.message };

  revalidatePath("/dashboard/shop-page");
  return {};
}

export async function deleteBanner(id: string): Promise<void> {
  const { shop } = await requireOwnShop();
  const admin = createAdminClient();
  await admin.from("banners").delete().eq("id", id).eq("shop_id", shop.id);
  revalidatePath("/dashboard/shop-page");
}
