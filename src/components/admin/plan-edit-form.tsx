"use client";

import { useState, useTransition } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { updatePlan } from "@/features/admin/actions";
import type { Plan } from "@/lib/config/plan-limits";

export function PlanEditForm({ plan }: { plan: Plan }) {
  const [form, setForm] = useState({
    name: plan.name,
    pricePaise: plan.price_paise,
    trialDays: plan.trial_days,
    maxProducts: plan.limits.max_products,
    maxBanners: plan.limits.max_banners,
    analytics: plan.limits.analytics,
    rankingWeight: plan.limits.ranking_weight,
    customTheme: plan.limits.custom_theme,
    supportTier: plan.limits.support_tier,
    isActive: plan.is_active,
  });
  const [pending, startTransition] = useTransition();
  const [saved, setSaved] = useState(false);

  function save() {
    startTransition(async () => {
      await updatePlan(plan.id, {
        name: form.name,
        pricePaise: form.pricePaise,
        trialDays: form.trialDays,
        isActive: form.isActive,
        limits: {
          max_products: form.maxProducts,
          max_banners: form.maxBanners,
          analytics: form.analytics,
          ranking_weight: form.rankingWeight,
          custom_theme: form.customTheme,
          support_tier: form.supportTier,
        },
      });
      setSaved(true);
    });
  }

  return (
    <div className="grid gap-4 sm:grid-cols-4">
      <div className="grid gap-1"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
      <div className="grid gap-1"><Label>Price (paise)</Label><Input type="number" value={form.pricePaise} onChange={(e) => setForm({ ...form, pricePaise: Number(e.target.value) })} /></div>
      <div className="grid gap-1"><Label>Trial days</Label><Input type="number" value={form.trialDays} onChange={(e) => setForm({ ...form, trialDays: Number(e.target.value) })} /></div>
      <div className="grid gap-1">
        <Label>Max products</Label>
        <Input
          type="number"
          value={form.maxProducts ?? ""}
          placeholder="unlimited"
          onChange={(e) => setForm({ ...form, maxProducts: e.target.value === "" ? null : Number(e.target.value) })}
        />
      </div>
      <div className="grid gap-1"><Label>Max banners</Label><Input type="number" value={form.maxBanners} onChange={(e) => setForm({ ...form, maxBanners: Number(e.target.value) })} /></div>
      <div className="grid gap-1">
        <Label>Analytics</Label>
        <select
          className="h-10 rounded-md border border-input bg-background px-3 text-sm"
          value={form.analytics}
          onChange={(e) => setForm({ ...form, analytics: e.target.value as typeof form.analytics })}
        >
          <option value="none">None</option>
          <option value="basic">Basic</option>
          <option value="full">Full</option>
        </select>
      </div>
      <div className="grid gap-1"><Label>Ranking weight</Label><Input type="number" value={form.rankingWeight} onChange={(e) => setForm({ ...form, rankingWeight: Number(e.target.value) })} /></div>
      <div className="grid gap-1"><Label>Support tier</Label><Input value={form.supportTier} onChange={(e) => setForm({ ...form, supportTier: e.target.value })} /></div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.customTheme} onChange={(e) => setForm({ ...form, customTheme: e.target.checked })} /> Custom theme
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} /> Active
      </label>

      <div className="col-span-full flex items-center gap-3">
        <Button variant="gradient" disabled={pending} onClick={save}>Save</Button>
        {saved && !pending ? <span className="text-sm text-emerald-600">Saved</span> : null}
      </div>
    </div>
  );
}
