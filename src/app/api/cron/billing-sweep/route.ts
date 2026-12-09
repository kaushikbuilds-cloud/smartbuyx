import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

const GRACE_DAYS = 3;

// Call on a schedule (Vercel Cron -> vercel.json already wires this to run
// daily). Vercel signs its own cron requests with `Authorization: Bearer
// ${CRON_SECRET}` automatically whenever that env var is set on the project
// -- this also accepts the token as ?token=... for manual/local testing.
export async function GET(req: NextRequest) {
  const authHeader = req.headers.get("authorization");
  const queryToken = req.nextUrl.searchParams.get("token");
  const expected = process.env.CRON_SECRET;
  const authorized = Boolean(expected) && (authHeader === `Bearer ${expected}` || queryToken === expected);
  if (!authorized) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const admin = createAdminClient();
  const now = new Date().toISOString();
  const graceUntil = new Date(Date.now() + GRACE_DAYS * 24 * 60 * 60 * 1000).toISOString();

  // Three sweeps, in order:
  //  1. trialing, trial ended -> past_due + grace_until = now + 3 days
  //     (current_period_end is also set here, as the trial's own end date --
  //     a successful payment during grace extends forward from it.)
  //  2. active, current_period_end passed -> past_due + grace_until = +3 days
  //  3. past_due, grace_until passed -> cancelled, and the shop is hidden
  //     (never deleted, per spec) -- unless an admin already suspended it,
  //     which this never overrides.
  const { data: trialsEnded } = await admin
    .from("subscriptions")
    .update({ status: "past_due", current_period_end: now, grace_until: graceUntil, updated_at: now })
    .eq("status", "trialing")
    .lt("trial_ends_at", now)
    .select("id");

  const { data: periodsEnded } = await admin
    .from("subscriptions")
    .update({ status: "past_due", grace_until: graceUntil, updated_at: now })
    .eq("status", "active")
    .lt("current_period_end", now)
    .select("id");

  const { data: graceExpired } = await admin
    .from("subscriptions")
    .update({ status: "cancelled", updated_at: now })
    .eq("status", "past_due")
    .lt("grace_until", now)
    .select("id, shop_id");

  for (const sub of graceExpired ?? []) {
    const { data: shop } = await admin.from("shops").select("status").eq("id", sub.shop_id).single();
    if (shop && shop.status !== "suspended") {
      await admin.from("shops").update({ status: "hidden", updated_at: now }).eq("id", sub.shop_id);
    }
  }

  return NextResponse.json({
    trialsMovedToPastDue: trialsEnded?.length ?? 0,
    periodsMovedToPastDue: periodsEnded?.length ?? 0,
    cancelledAndHidden: graceExpired?.length ?? 0,
  });
}
