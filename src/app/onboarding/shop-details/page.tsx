import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth/guards";
import { createAdminClient } from "@/lib/supabase/admin";
import { ShopDetailsForm } from "@/components/shop/shop-details-form";
import { createShop } from "@/features/shops/actions";

export const metadata = { title: "Shop details" };
export const dynamic = "force-dynamic";

export default async function ShopDetailsPage() {
  const { userId } = await requireUser();
  const admin = createAdminClient();
  const { data: profile } = await admin.from("profiles").select("pending_plan_id").eq("id", userId).single();
  if (!profile?.pending_plan_id) redirect("/onboarding/plan");

  return (
    <div className="container mx-auto max-w-xl px-4 py-12">
      <h1 className="mb-6 text-2xl font-bold">Tell us about your shop</h1>
      <ShopDetailsForm action={createShop} submitLabel="Create my shop" />
    </div>
  );
}
