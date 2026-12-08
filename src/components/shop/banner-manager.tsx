"use client";

import { useActionState } from "react";
import { Trash2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { SubmitButton } from "@/components/shared/submit-button";
import { Card, CardContent } from "@/components/ui/card";
import { addBanner, deleteBanner } from "@/features/banners/actions";
import type { Banner } from "@/features/banners/queries";

export function BannerManager({ banners, maxBanners }: { banners: Banner[]; maxBanners: number }) {
  const [state, formAction] = useActionState<{ error?: string } | null, FormData>(addBanner, null);

  return (
    <div className="space-y-4">
      {banners.map((b) => (
        <Card key={b.id}>
          <CardContent className="flex items-center justify-between gap-4 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={b.image_url} alt="" className="h-16 w-32 rounded-md object-cover" />
            <form action={deleteBanner.bind(null, b.id)}>
              <Button variant="ghost" size="icon" type="submit"><Trash2 className="h-4 w-4 text-destructive" /></Button>
            </form>
          </CardContent>
        </Card>
      ))}

      {banners.length < maxBanners ? (
        <form action={formAction} className="flex max-w-lg flex-col gap-3">
          <div className="grid gap-2">
            <Label htmlFor="imageUrl">Banner image URL</Label>
            <Input id="imageUrl" name="imageUrl" placeholder="https://..." required />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="linkUrl">Link URL (optional)</Label>
            <Input id="linkUrl" name="linkUrl" placeholder="https://..." />
          </div>
          {state?.error ? <p className="text-sm text-destructive">{state.error}</p> : null}
          <SubmitButton variant="outline" className="w-fit">Add banner</SubmitButton>
        </form>
      ) : null}
    </div>
  );
}
