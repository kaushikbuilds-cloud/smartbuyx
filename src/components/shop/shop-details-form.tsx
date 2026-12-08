"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Shop } from "@/features/shops/types";

type ActionState = { error?: string; success?: string } | null;

export function ShopDetailsForm({
  action,
  shop,
  submitLabel = "Continue",
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  shop?: Shop;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, null);

  return (
    <form action={formAction} className="max-w-xl space-y-5">
      <div className="grid gap-2">
        <Label htmlFor="name">Shop name</Label>
        <Input id="name" name="name" defaultValue={shop?.name} required placeholder="e.g. Sri Krishna Stores" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" name="category" defaultValue={shop?.category ?? ""} placeholder="Grocery, Electronics..." />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="city">City</Label>
          <Input id="city" name="city" defaultValue={shop?.city ?? ""} placeholder="Chennai" />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="address">Address</Label>
        <Input id="address" name="address" defaultValue={shop?.address ?? ""} placeholder="Street, area" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="phone">Phone (for WhatsApp/call)</Label>
          <Input id="phone" name="phone" defaultValue={shop?.phone ?? ""} placeholder="9198XXXXXXXX" />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="logoUrl">Logo URL</Label>
          <Input id="logoUrl" name="logoUrl" defaultValue={shop?.logo_url ?? ""} placeholder="https://..." />
        </div>
      </div>

      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state?.success ? <p className="text-sm text-emerald-600">{state.success}</p> : null}

      <SubmitButton variant="gradient">{submitLabel}</SubmitButton>
    </form>
  );
}
