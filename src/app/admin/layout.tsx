import Link from "next/link";
import { Store, Layers, Ticket } from "lucide-react";
import { requireAdmin } from "@/lib/auth/guards";

const NAV = [
  { href: "/admin/shops", label: "Shops", icon: Store },
  { href: "/admin/plans", label: "Plans", icon: Layers },
  { href: "/admin/tickets", label: "Tickets", icon: Ticket },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();

  return (
    <div className="container mx-auto grid gap-6 px-4 py-6 md:grid-cols-[220px_1fr]">
      <aside className="space-y-1">
        <p className="mb-4 px-2 font-semibold">Admin</p>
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
