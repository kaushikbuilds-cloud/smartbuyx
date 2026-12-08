import Link from "next/link";
import { LayoutDashboard, Package, Store, CreditCard } from "lucide-react";
import { requireOwnShop } from "@/lib/auth/guards";
import { Badge } from "@/components/ui/badge";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/products", label: "Products", icon: Package },
  { href: "/dashboard/shop-page", label: "Shop page", icon: Store },
  { href: "/dashboard/billing", label: "Billing", icon: CreditCard },
];

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { shop } = await requireOwnShop();

  return (
    <div className="container mx-auto grid gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
      <aside className="space-y-1">
        <div className="mb-4 flex items-center gap-2 px-2">
          <p className="truncate font-semibold">{shop.name}</p>
          <Badge variant={shop.status === "active" ? "success" : shop.status === "pending" ? "secondary" : "destructive"}>
            {shop.status}
          </Badge>
        </div>
        {NAV.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <item.icon className="h-4 w-4" /> {item.label}
          </Link>
        ))}
      </aside>
      <main>{children}</main>
    </div>
  );
}
