"use client";

import { useTransition } from "react";
import { Button } from "@/components/ui/button";
import { setShopStatus } from "@/features/shops/actions";

export function ShopStatusActions({ shopId, status }: { shopId: string; status: string }) {
  const [pending, startTransition] = useTransition();

  return (
    <div className="flex gap-2">
      {status !== "active" ? (
        <Button variant="gradient" disabled={pending} onClick={() => startTransition(() => setShopStatus(shopId, "active"))}>
          Approve
        </Button>
      ) : null}
      {status !== "suspended" ? (
        <Button variant="destructive" disabled={pending} onClick={() => startTransition(() => setShopStatus(shopId, "suspended"))}>
          Suspend
        </Button>
      ) : null}
      {status === "suspended" || status === "hidden" ? (
        <Button variant="outline" disabled={pending} onClick={() => startTransition(() => setShopStatus(shopId, "pending"))}>
          Reset to pending
        </Button>
      ) : null}
    </div>
  );
}
