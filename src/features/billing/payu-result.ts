// Shared by both PayU entry points: the redirect callback (surl/furl,
// browser POST after checkout) and the webhook (server-to-server, doesn't
// depend on the customer's browser making it back to the site). Both
// receive the same field shape from PayU and use the same hash formula to
// verify authenticity. The pending->captured claim on the payments row makes
// this idempotent, so it's safe for the webhook and the redirect callback to
// both land on the same payment.
import { verifyPayuResponseHash } from "@/lib/payu/client";
import { createAdminClient } from "@/lib/supabase/admin";

export type PayuResultOutcome = { subscriptionId: string | null; status: "captured" | "failed" | "invalid" };

export async function handlePayuResult(form: FormData): Promise<PayuResultOutcome> {
  const get = (k: string) => (form.get(k) as string | null) ?? "";

  const key = get("key");
  const txnid = get("txnid");
  const amount = get("amount");
  const productinfo = get("productinfo");
  const firstname = get("firstname");
  const email = get("email");
  const status = get("status");
  const hash = get("hash");
  const mihpayid = get("mihpayid");

  const valid = Boolean(txnid) && verifyPayuResponseHash({ key, txnid, amount, productinfo, firstname, email, status, hash });

  const admin = createAdminClient();
  const { data: payment, error: lookupError } = await admin
    .from("payments")
    .select("id, subscription_id, status")
    .eq("payu_txnid", txnid)
    .maybeSingle();

  if (lookupError) {
    console.error("[payu-result] payments lookup failed", { txnid, message: lookupError.message });
  }

  if (!valid || !payment) {
    if (payment) {
      await admin.from("payments").update({ status: "failed", raw: Object.fromEntries(form) }).eq("payu_txnid", txnid);
    }
    return { subscriptionId: payment?.subscription_id ?? null, status: "invalid" };
  }

  if (status === "success") {
    // Atomic claim: only the caller that flips created->captured proceeds,
    // so a retried webhook/callback never extends the period twice.
    const { data: claimed } = await admin
      .from("payments")
      .update({ payu_mihpayid: mihpayid || null, status: "captured", raw: Object.fromEntries(form) })
      .eq("payu_txnid", txnid)
      .eq("status", "created")
      .select("id")
      .single();

    if (claimed && payment.subscription_id) {
      await extendSubscription(payment.subscription_id);
    }
    return { subscriptionId: payment.subscription_id, status: "captured" };
  }

  await admin.from("payments").update({ status: "failed", raw: Object.fromEntries(form) }).eq("payu_txnid", txnid);
  return { subscriptionId: payment.subscription_id, status: "failed" };
}

async function extendSubscription(subscriptionId: string): Promise<void> {
  const admin = createAdminClient();
  const { data: subscription } = await admin
    .from("subscriptions")
    .select("id, shop_id, current_period_end")
    .eq("id", subscriptionId)
    .single();
  if (!subscription) return;

  // Extend from whichever is later: "now" (first payment, or paying after a
  // lapse) or the existing period end (an early renewal shouldn't shorten
  // what's already paid for).
  const base = subscription.current_period_end && new Date(subscription.current_period_end) > new Date()
    ? new Date(subscription.current_period_end)
    : new Date();
  const newPeriodEnd = new Date(base.getTime() + 30 * 24 * 60 * 60 * 1000);

  await admin
    .from("subscriptions")
    .update({ status: "active", current_period_end: newPeriodEnd.toISOString(), grace_until: null, updated_at: new Date().toISOString() })
    .eq("id", subscriptionId);

  // Reactivate only a shop this same billing flow hid -- never override an
  // admin's explicit "suspended" with a payment success.
  const { data: shop } = await admin.from("shops").select("status").eq("id", subscription.shop_id).single();
  if (shop?.status === "hidden") {
    await admin.from("shops").update({ status: "active", updated_at: new Date().toISOString() }).eq("id", subscription.shop_id);
  }
}
