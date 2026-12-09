"use server";

import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { requireOwnShop } from "@/lib/auth/guards";
import { getPlan } from "@/features/plans/queries";
import { generatePayuRequestHash, payuBaseUrl, txnidForPayment, isPayuConfigured } from "@/lib/payu/client";

export type CreatePaymentResult = { ok: true; paymentId: string } | { ok: false; error: string };

// Starts a PayU payment to extend the shop's current subscription by one
// month -- callable any time (early renewal, clearing a past-due balance, or
// the first payment after trial). The client navigates (plain top-level
// navigation) to /billing/pay/[paymentId], a server-rendered page that
// renders the actual auto-submitting <form> as real HTML. PayU posts the
// result to /api/payu/callback (see payu-result.ts for verification +
// period extension).
export async function createPlanPayment(): Promise<CreatePaymentResult> {
  const { profile, shop } = await requireOwnShop();
  if (!isPayuConfigured()) return { ok: false, error: "Payments are not configured yet." };
  if (!shop.plan_id) return { ok: false, error: "This shop has no plan." };

  const plan = await getPlan(shop.plan_id);
  if (!plan) return { ok: false, error: "Plan not found." };
  if (!profile.phone) return { ok: false, error: "Add a phone number to your account before paying." };

  const admin = createAdminClient();
  const { data: subscription } = await admin
    .from("subscriptions")
    .select("id")
    .eq("shop_id", shop.id)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (!subscription) return { ok: false, error: "No subscription found for this shop." };

  const { data: payment, error: insertErr } = await admin
    .from("payments")
    .insert({ subscription_id: subscription.id, status: "created" })
    .select("id")
    .single();
  if (insertErr) return { ok: false, error: insertErr.message };

  const key = process.env.PAYU_MERCHANT_KEY!;
  const txnid = txnidForPayment(payment.id);
  const amount = (plan.price_paise / 100).toFixed(2); // must be byte-identical everywhere it's used
  const productinfo = `SmartBuyX ${plan.name} plan`;
  const firstname = (profile.full_name ?? profile.email ?? "Shop owner").split(" ")[0];
  const email = profile.email ?? "";
  const phone = profile.phone;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;
  const surl = `${appUrl}/api/payu/callback`;
  const furl = `${appUrl}/api/payu/callback`; // same route -- it reads `status` from the posted body

  const hash = generatePayuRequestHash({ key, txnid, amount, productinfo, firstname, email });
  const payuFields = { payuUrl: payuBaseUrl(), key, txnid, amount, productinfo, firstname, email, phone, surl, furl, hash };

  const { error: updateErr } = await admin
    .from("payments")
    .update({ payu_txnid: txnid, amount_paise: plan.price_paise, raw: { payu_request_fields: payuFields } })
    .eq("id", payment.id);
  if (updateErr) return { ok: false, error: updateErr.message };

  return { ok: true, paymentId: payment.id };
}

export async function payNowAndRedirect(): Promise<void> {
  const result = await createPlanPayment();
  if (!result.ok) throw new Error(result.error);
  redirect(`/billing/pay/${result.paymentId}`);
}
