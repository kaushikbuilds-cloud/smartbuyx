"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { resolveTicket } from "@/features/admin/actions";

export function TicketActions({ ticketId, status }: { ticketId: string; status: string }) {
  const [pending, startTransition] = useTransition();
  if (status === "resolved") return null;

  return (
    <div className="flex gap-2">
      {status === "open" ? (
        <Button size="sm" variant="outline" disabled={pending} onClick={() => startTransition(() => resolveTicket(ticketId, "in_progress"))}>
          Mark in progress
        </Button>
      ) : null}
      <Button size="sm" variant="gradient" disabled={pending} onClick={() => startTransition(() => resolveTicket(ticketId, "resolved"))}>
        Mark resolved
      </Button>
    </div>
  );
}
