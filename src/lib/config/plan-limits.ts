// Mirrors the `limits` jsonb shape seeded onto the `plans` table in
// 0001_platform_reset.sql. Server-side enforcement reads the shop's current
// plan row and checks against these -- never trust a client-supplied limit.
export type PlanLimits = {
  max_products: number | null; // null = unlimited
  max_banners: number;
  analytics: "none" | "basic" | "full";
  ranking_weight: number;
  custom_theme: boolean;
  support_tier: string;
};

export type Plan = {
  id: string;
  name: string;
  price_paise: number;
  trial_days: number;
  limits: PlanLimits;
  is_active: boolean;
};
