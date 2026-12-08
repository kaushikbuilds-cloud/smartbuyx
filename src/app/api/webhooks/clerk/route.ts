import { NextResponse, type NextRequest } from "next/server";
import { Webhook } from "svix";
import { createAdminClient } from "@/lib/supabase/admin";

type ClerkUserEvent = {
  type: string;
  data: {
    id: string;
    email_addresses?: { id: string; email_address: string }[];
    primary_email_address_id?: string;
    phone_numbers?: { id: string; phone_number: string }[];
    primary_phone_number_id?: string;
    first_name?: string | null;
    last_name?: string | null;
  };
};

// Registered in Clerk dashboard -> Webhooks for user.created/updated/deleted.
// Signature verification (svix) is mandatory here -- this is the only place
// `profiles` rows are created, so an unverified POST could let anyone inject
// an arbitrary profile id/role.
export async function POST(req: NextRequest) {
  const secret = process.env.CLERK_WEBHOOK_SIGNING_SECRET;
  if (!secret) return NextResponse.json({ error: "Webhook not configured" }, { status: 500 });

  const payload = await req.text();
  const svixId = req.headers.get("svix-id");
  const svixTimestamp = req.headers.get("svix-timestamp");
  const svixSignature = req.headers.get("svix-signature");
  if (!svixId || !svixTimestamp || !svixSignature) {
    return NextResponse.json({ error: "Missing svix headers" }, { status: 400 });
  }

  let event: ClerkUserEvent;
  try {
    const wh = new Webhook(secret);
    event = wh.verify(payload, {
      "svix-id": svixId,
      "svix-timestamp": svixTimestamp,
      "svix-signature": svixSignature,
    }) as ClerkUserEvent;
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const admin = createAdminClient();
  const { id, email_addresses, primary_email_address_id, phone_numbers, primary_phone_number_id, first_name, last_name } = event.data;

  if (event.type === "user.deleted") {
    await admin.from("profiles").delete().eq("id", id);
    return NextResponse.json({ received: true });
  }

  if (event.type === "user.created" || event.type === "user.updated") {
    const email = email_addresses?.find((e) => e.id === primary_email_address_id)?.email_address ?? email_addresses?.[0]?.email_address ?? null;
    const phone = phone_numbers?.find((p) => p.id === primary_phone_number_id)?.phone_number ?? phone_numbers?.[0]?.phone_number ?? null;
    const fullName = [first_name, last_name].filter(Boolean).join(" ") || null;

    await admin.from("profiles").upsert(
      { id, email, phone, full_name: fullName, updated_at: new Date().toISOString() },
      { onConflict: "id" }
    );
  }

  return NextResponse.json({ received: true });
}
