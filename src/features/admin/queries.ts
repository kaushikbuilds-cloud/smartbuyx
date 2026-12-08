import { createAdminClient } from "@/lib/supabase/admin";

export async function listShopsForAdmin(status?: string) {
  const admin = createAdminClient();
  let query = admin
    .from("shops")
    .select("id, slug, name, city, category, status, plan_id, owner_id, created_at")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data } = await query;
  return data ?? [];
}

export async function getShopForAdmin(id: string) {
  const admin = createAdminClient();
  const { data } = await admin
    .from("shops")
    .select("*, profiles!shops_owner_id_fkey(email, phone, full_name), subscriptions(*)")
    .eq("id", id)
    .maybeSingle();
  return data;
}

export async function listSupportTickets(status?: string) {
  const admin = createAdminClient();
  let query = admin
    .from("support_tickets")
    .select("id, shop_id, raised_by, subject, message, status, created_at")
    .order("created_at", { ascending: false });
  if (status) query = query.eq("status", status);
  const { data } = await query;
  return data ?? [];
}

export async function getAdminOverview() {
  const admin = createAdminClient();
  const [{ count: pendingShops }, { count: activeShops }, { count: openTickets }] = await Promise.all([
    admin.from("shops").select("id", { count: "exact", head: true }).eq("status", "pending"),
    admin.from("shops").select("id", { count: "exact", head: true }).eq("status", "active"),
    admin.from("support_tickets").select("id", { count: "exact", head: true }).eq("status", "open"),
  ]);
  return {
    pendingShops: pendingShops ?? 0,
    activeShops: activeShops ?? 0,
    openTickets: openTickets ?? 0,
  };
}
