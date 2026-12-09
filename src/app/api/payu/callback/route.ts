import { NextResponse, type NextRequest } from "next/server";
import { handlePayuResult } from "@/features/billing/payu-result";

// Both surl and furl point here (see createPlanPayment) -- PayU decides
// success vs failure server-side and POSTs the outcome. This is the
// browser-facing path: it redirects the owner to a result page. The
// server-to-server /api/payu/webhook route (configured in PayU's dashboard)
// covers the case where the owner's browser never makes it back here.
export async function POST(req: NextRequest) {
  const form = await req.formData();
  const result = await handlePayuResult(form);
  const appUrl = process.env.NEXT_PUBLIC_APP_URL!;

  if (result.status === "captured") {
    return NextResponse.redirect(`${appUrl}/dashboard/billing?paid=1`, 303);
  }
  return NextResponse.redirect(`${appUrl}/dashboard/billing?paid=0`, 303);
}
