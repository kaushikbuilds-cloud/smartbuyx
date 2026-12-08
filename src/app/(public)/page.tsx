import Link from "next/link";
import { Search, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { searchShops, listCategories } from "@/features/shops/queries";
import { ShopCard } from "@/components/shop/shop-card";

export default async function HomePage() {
  const [shops, categories] = await Promise.all([searchShops({ limit: 12 }), listCategories()]);

  return (
    <div>
      <section className="border-b bg-gradient-to-br from-brand/10 to-brand-2/10">
        <div className="container mx-auto px-4 py-16 text-center">
          <h1 className="text-3xl font-bold tracking-tight md:text-5xl">Find shops near you</h1>
          <p className="mt-3 text-muted-foreground">Browse local shops, see what they sell, and reach out directly.</p>
          <form action="/search" className="mx-auto mt-8 flex max-w-xl gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                name="q"
                placeholder="Search shops, categories..."
                className="h-11 w-full rounded-md border border-input bg-background pl-9 pr-3 text-sm"
              />
            </div>
            <Button type="submit" variant="gradient" size="lg">Search</Button>
          </form>
        </div>
      </section>

      {categories.length > 0 ? (
        <section className="container mx-auto px-4 py-8">
          <h2 className="mb-4 text-lg font-semibold">Categories</h2>
          <div className="flex flex-wrap gap-2">
            {categories.map((c) => (
              <Link key={c} href={`/search?category=${encodeURIComponent(c)}`}>
                <Card className="px-4 py-2 text-sm font-medium transition-shadow hover:shadow-card">{c}</Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <section className="container mx-auto px-4 py-8">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Shops</h2>
          <Button variant="ghost" asChild><Link href="/search">View all</Link></Button>
        </div>
        {shops.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 p-12 text-center text-muted-foreground">
              <MapPin className="h-8 w-8" />
              No shops listed yet.
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {shops.map((s) => <ShopCard key={s.id} shop={s} />)}
          </div>
        )}
      </section>
    </div>
  );
}
