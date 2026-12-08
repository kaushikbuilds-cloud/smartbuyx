import { notFound } from "next/navigation";
import { getShopForAdmin } from "@/features/admin/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ShopStatusActions } from "@/components/admin/shop-status-actions";

export const metadata = { title: "Shop detail · Admin" };
export const dynamic = "force-dynamic";

export default async function AdminShopDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shop = await getShopForAdmin(id);
  if (!shop) notFound();

  const owner = shop.profiles as unknown as { email: string | null; phone: string | null; full_name: string | null } | null;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">{shop.name}</h1>
        <Badge>{shop.status}</Badge>
      </div>

      <Card>
        <CardContent className="grid gap-2 p-6 text-sm">
          <p><span className="text-muted-foreground">Slug:</span> /s/{shop.slug}</p>
          <p><span className="text-muted-foreground">Category:</span> {shop.category ?? "—"}</p>
          <p><span className="text-muted-foreground">City:</span> {shop.city ?? "—"}</p>
          <p><span className="text-muted-foreground">Address:</span> {shop.address ?? "—"}</p>
          <p><span className="text-muted-foreground">Phone:</span> {shop.phone ?? "—"}</p>
          <p><span className="text-muted-foreground">Owner:</span> {owner?.full_name ?? "—"} ({owner?.email ?? "—"})</p>
        </CardContent>
      </Card>

      <ShopStatusActions shopId={shop.id} status={shop.status} />
    </div>
  );
}
