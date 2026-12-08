"use server";

import { requireUser } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { z } from "zod";

const ticketSchema = z.object({
  subject: z.string().trim().min(3).max(140),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
  shopId: z.string().uuid().optional().or(z.literal("")),
});

export async function createSupportTicket(_prev: { error?: string; success?: string } | null, formData: FormData) {
  const { userId } = await requireUser();
  const parsed = ticketSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const admin = createAdminClient();
  const { error } = await admin.from("support_tickets").insert({
    shop_id: parsed.data.shopId || null,
    raised_by: userId,
    subject: parsed.data.subject,
    message: parsed.data.message || null,
  });
  if (error) return { error: error.message };
  return { success: "Ticket raised — we'll get back to you soon." };
}
