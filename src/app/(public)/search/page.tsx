import { searchShops } from "@/features/shops/queries";
import { ShopCard } from "@/components/shop/shop-card";
import { Card, CardContent } from "@/components/ui/card";

export const metadata = { title: "Search shops" };
export const dynamic = "force-dynamic";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string; city?: string }>;
}) {
  const { q, category, city } = await searchParams;
  const shops = await searchShops({ q, category, city, limit: 48 });

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">
        {q ? `Results for "${q}"` : category ? `${category} shops` : "All shops"}
      </h1>
      {shops.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No shops found.</CardContent></Card>
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {shops.map((s) => <ShopCard key={s.id} shop={s} />)}
        </div>
      )}
    </div>
  );
}
