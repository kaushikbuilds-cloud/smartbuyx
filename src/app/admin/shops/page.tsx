import Link from "next/link";
import { listShopsForAdmin } from "@/features/admin/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export const metadata = { title: "Shops · Admin" };
export const dynamic = "force-dynamic";

const STATUS_VARIANT = { active: "success", pending: "secondary", suspended: "destructive", hidden: "outline" } as const;

export default async function AdminShopsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const shops = await listShopsForAdmin(status);

  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">Shops</h1>
      <Card>
        <CardContent className="overflow-x-auto p-0">
          <table className="w-full min-w-[600px] text-sm">
            <thead className="border-b text-left text-muted-foreground">
              <tr>
                <th className="p-3">Shop</th>
                <th className="p-3">City</th>
                <th className="p-3">Category</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {shops.map((s) => (
                <tr key={s.id} className="border-b last:border-0 hover:bg-muted/50">
                  <td className="p-3"><Link href={`/admin/shops/${s.id}`} className="font-medium hover:underline">{s.name}</Link></td>
                  <td className="p-3 text-muted-foreground">{s.city}</td>
                  <td className="p-3 text-muted-foreground">{s.category}</td>
                  <td className="p-3"><Badge variant={STATUS_VARIANT[s.status as keyof typeof STATUS_VARIANT]}>{s.status}</Badge></td>
                </tr>
              ))}
              {shops.length === 0 ? (
                <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">No shops.</td></tr>
              ) : null}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
