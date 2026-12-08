import Link from "next/link";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { requireOwnShop } from "@/lib/auth/guards";
import { listShopProducts } from "@/features/products/queries";
import { getPlan } from "@/features/plans/queries";
import { deleteProduct } from "@/features/products/actions";
import { formatINR } from "@/lib/utils/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Products" };
export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const { shop } = await requireOwnShop();
  const [products, plan] = await Promise.all([listShopProducts(shop.id), shop.plan_id ? getPlan(shop.plan_id) : null]);
  const max = plan?.limits.max_products ?? null;

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Products</h1>
          <p className="text-sm text-muted-foreground">{products.length}{max !== null ? ` / ${max}` : ""} products</p>
        </div>
        <Button variant="gradient" asChild><Link href="/dashboard/products/new"><Plus className="h-4 w-4" /> Add product</Link></Button>
      </div>

      {products.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No products yet.</CardContent></Card>
      ) : (
        <div className="space-y-2">
          {products.map((p) => (
            <Card key={p.id}>
              <CardContent className="flex items-center justify-between gap-4 p-4">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 shrink-0 overflow-hidden rounded-md bg-muted">
                    {p.images[0] ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={p.images[0].url} alt={p.name} className="h-full w-full object-cover" />
                    ) : null}
                  </div>
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground">{formatINR(p.price)} · Stock: {p.stock}</p>
                  </div>
                  {!p.active ? <Badge variant="secondary">Inactive</Badge> : null}
                </div>
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon" asChild><Link href={`/dashboard/products/${p.id}/edit`}><Pencil className="h-4 w-4" /></Link></Button>
                  <form action={async () => { "use server"; await deleteProduct(p.id); }}>
                    <Button variant="ghost" size="icon" type="submit"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
