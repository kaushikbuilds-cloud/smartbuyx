"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireOwnShop } from "@/lib/auth/guards";
import { checkProductLimit } from "@/features/plans/limits";
import { productSchema } from "./schemas";

export type ActionState = { error?: string; success?: string } | null;

function parseImages(formData: FormData): string[] {
  const raw = (formData.get("images") as string) || "";
  return raw.split(/[\n,]/).map((s) => s.trim()).filter((s) => /^https?:\/\//.test(s));
}

// An unchecked checkbox simply isn't present in FormData, so "active" needs
// an explicit presence check -- a schema `.default(true)` on the raw spread
// would see it as "missing" and default to true even when the seller
// unchecked it.
function parseFormData(formData: FormData) {
  return {
    ...Object.fromEntries(formData),
    images: parseImages(formData),
    active: formData.has("active"),
  };
}

export async function createProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const { shop } = await requireOwnShop();

  const limit = await checkProductLimit(shop.id);
  if (!limit.ok) return { error: limit.reason };

  const parsed = productSchema.safeParse(parseFormData(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;

  const admin = createAdminClient();
  const { error } = await admin.from("products").insert({
    shop_id: shop.id,
    name: p.name,
    description: p.description || null,
    price: p.price,
    category: p.category || null,
    stock: p.stock,
    active: p.active,
    images: p.images.map((url) => ({ url })),
  });
  if (error) return { error: error.message };

  revalidatePath("/dashboard/products");
  redirect("/dashboard/products");
}

export async function updateProduct(id: string, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const { shop } = await requireOwnShop();
  const parsed = productSchema.safeParse(parseFormData(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };
  const p = parsed.data;

  const admin = createAdminClient();
  const { error } = await admin
    .from("products")
    .update({
      name: p.name,
      description: p.description || null,
      price: p.price,
      category: p.category || null,
      stock: p.stock,
      active: p.active,
      images: p.images.map((url) => ({ url })),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("shop_id", shop.id); // ownership check, not just an existence check
  if (error) return { error: error.message };

  revalidatePath("/dashboard/products");
  return { success: "Product updated." };
}

export async function deleteProduct(id: string): Promise<void> {
  const { shop } = await requireOwnShop();
  const admin = createAdminClient();
  await admin.from("products").delete().eq("id", id).eq("shop_id", shop.id);
  revalidatePath("/dashboard/products");
}
