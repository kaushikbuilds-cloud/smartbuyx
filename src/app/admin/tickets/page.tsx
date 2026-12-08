import { listSupportTickets } from "@/features/admin/queries";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TicketActions } from "@/components/admin/ticket-actions";

export const metadata = { title: "Tickets · Admin" };
export const dynamic = "force-dynamic";

export default async function AdminTicketsPage() {
  const tickets = await listSupportTickets();

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Support tickets</h1>
      {tickets.length === 0 ? (
        <Card><CardContent className="p-12 text-center text-muted-foreground">No tickets.</CardContent></Card>
      ) : (
        tickets.map((t) => (
          <Card key={t.id}>
            <CardContent className="space-y-2 p-4">
              <div className="flex items-center justify-between">
                <p className="font-medium">{t.subject}</p>
                <Badge variant={t.status === "open" ? "destructive" : t.status === "in_progress" ? "secondary" : "success"}>{t.status}</Badge>
              </div>
              {t.message ? <p className="text-sm text-muted-foreground">{t.message}</p> : null}
              <TicketActions ticketId={t.id} status={t.status} />
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );
}
