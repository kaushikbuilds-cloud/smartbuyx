import Link from "next/link";
import { Store } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Shop } from "@/features/shops/types";

export function ShopCard({ shop }: { shop: Shop }) {
  return (
    <Link href={`/s/${shop.slug}`}>
      <Card className="h-full transition-shadow hover:shadow-card">
        <CardContent className="flex flex-col items-center gap-2 p-4 text-center">
          <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-muted">
            {shop.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shop.logo_url} alt={shop.name} className="h-full w-full object-cover" />
            ) : (
              <Store className="h-7 w-7 text-muted-foreground" />
            )}
          </div>
          <p className="line-clamp-1 font-medium">{shop.name}</p>
          <p className="line-clamp-1 text-xs text-muted-foreground">{[shop.category, shop.city].filter(Boolean).join(" · ")}</p>
        </CardContent>
      </Card>
    </Link>
  );
}
