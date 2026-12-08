import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";

export type Profile = {
  id: string;
  email: string | null;
  phone: string | null;
  full_name: string | null;
  role: "customer" | "shop_owner" | "admin";
};

// Every server action/route that touches owner- or admin-only data calls one
// of these first. profiles rows are upserted by the Clerk webhook
// (/api/webhooks/clerk), so a signed-in Clerk user should always have one;
// requireUser treats a missing row as a (rare) sync race, not a crash.
export async function requireUser(): Promise<{ userId: string; profile: Profile }> {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const admin = createAdminClient();
  const { data: profile } = await admin
    .from("profiles")
    .select("id, email, phone, full_name, role")
    .eq("id", userId)
    .maybeSingle();

  if (!profile) redirect("/sign-in?sync=1");
  return { userId, profile: profile as Profile };
}

export async function requireAdmin(): Promise<{ userId: string; profile: Profile }> {
  const result = await requireUser();
  if (result.profile.role !== "admin") redirect("/");
  return result;
}

// A "shop owner" isn't a fixed role gate like admin -- any customer becomes
// one the moment they own a shops row (via onboarding), so ownership is
// checked directly rather than against profiles.role.
export async function requireShopOwner(shopId: string): Promise<{ userId: string; profile: Profile }> {
  const result = await requireUser();
  const admin = createAdminClient();
  const { data: shop } = await admin.from("shops").select("owner_id").eq("id", shopId).maybeSingle();
  if (!shop || shop.owner_id !== result.userId) redirect("/");
  return result;
}

// Convenience for dashboard pages that need "the current user's shop" rather
// than a specific shop id from a route param.
export async function requireOwnShop() {
  const { userId, profile } = await requireUser();
  const admin = createAdminClient();
  const { data: shop } = await admin.from("shops").select("*").eq("owner_id", userId).maybeSingle();
  if (!shop) redirect("/onboarding/plan");
  return { userId, profile, shop };
}
