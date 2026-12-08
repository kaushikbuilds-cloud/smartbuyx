"use client";

import { useActionState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SubmitButton } from "@/components/shared/submit-button";
import type { Product } from "@/features/products/types";

type ActionState = { error?: string; success?: string } | null;

export function ProductForm({
  action,
  product,
  submitLabel = "Save product",
}: {
  action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
  product?: Product;
  submitLabel?: string;
}) {
  const [state, formAction] = useActionState<ActionState, FormData>(action, null);
  const imagesText = product?.images.map((i) => i.url).join("\n") ?? "";

  return (
    <form action={formAction} className="max-w-xl space-y-5">
      <div className="grid gap-2">
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" defaultValue={product?.name} required />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          defaultValue={product?.description ?? ""}
          rows={4}
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>
      <div className="grid grid-cols-3 gap-4">
        <div className="grid gap-2">
          <Label htmlFor="price">Price (₹)</Label>
          <Input id="price" name="price" type="number" step="0.01" min="0" defaultValue={product?.price} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="stock">Stock</Label>
          <Input id="stock" name="stock" type="number" min="0" defaultValue={product?.stock ?? 0} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="category">Category</Label>
          <Input id="category" name="category" defaultValue={product?.category ?? ""} />
        </div>
      </div>
      <div className="grid gap-2">
        <Label htmlFor="images">Image URLs (one per line)</Label>
        <textarea
          id="images"
          name="images"
          defaultValue={imagesText}
          rows={3}
          placeholder="https://..."
          className="rounded-md border border-input bg-background px-3 py-2 text-sm"
        />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="active" value="true" defaultChecked={product?.active ?? true} />
        Visible on shop page
      </label>

      {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
      {state?.success ? <p className="text-sm text-emerald-600">{state.success}</p> : null}

      <SubmitButton variant="gradient">{submitLabel}</SubmitButton>
    </form>
  );
}
