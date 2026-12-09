import { notFound } from "next/navigation";
import { requireOwnShop } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = { title: "Redirecting to payment..." };
export const dynamic = "force-dynamic";

type PayuRequestFields = {
  payuUrl: string; key: string; txnid: string; amount: string; productinfo: string;
  firstname: string; email: string; phone: string; surl: string; furl: string; hash: string;
};

// Server-rendered auto-submitting form -- deliberately NOT built via client
// JavaScript DOM manipulation. Reached via a plain top-level navigation from
// the billing page (see features/billing/actions.ts).
export default async function PayuBillingBridgePage({ params }: { params: Promise<{ paymentId: string }> }) {
  const { paymentId } = await params;
  const { shop } = await requireOwnShop();
  const admin = createAdminClient();

  // Ownership check: the payment's subscription must belong to this shop.
  const { data: payment } = await admin
    .from("payments")
    .select("id, status, raw, subscriptions!inner(shop_id)")
    .eq("id", paymentId)
    .eq("status", "created")
    .eq("subscriptions.shop_id", shop.id)
    .maybeSingle();
  if (!payment) notFound();

  const fields = (payment.raw as { payu_request_fields?: PayuRequestFields })?.payu_request_fields;
  if (!fields) notFound();

  const { payuUrl, ...formFields } = fields;

  return (
    <main style={{ fontFamily: "sans-serif", textAlign: "center", marginTop: "4rem" }}>
      <p>Redirecting to secure payment&hellip;</p>
      <form id="payu-form" method="POST" action={payuUrl}>
        {Object.entries(formFields).map(([name, value]) => (
          <input key={name} type="hidden" name={name} value={value} />
        ))}
      </form>
      <script dangerouslySetInnerHTML={{ __html: "document.getElementById('payu-form').submit();" }} />
    </main>
  );
}
