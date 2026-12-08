import type { MetadataRoute } from "next";
import { createAdminClient } from "@/lib/supabase/admin";
import { isSupabaseConfigured } from "@/lib/supabase/config";

const SITE_URL = "https://smartbuyx.in";

const STATIC_ROUTES = [
  { path: "/", priority: 1, changeFrequency: "daily" as const },
  { path: "/search", priority: 0.8, changeFrequency: "hourly" as const },
];

// Dynamic: active shop storefront URLs so search engines can discover them
// without crawling through client-side filters.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: `${SITE_URL}${r.path}`,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  if (!isSupabaseConfigured()) return staticEntries;

  try {
    const admin = createAdminClient();
    const { data: shops } = await admin
      .from("shops")
      .select("slug, updated_at")
      .eq("status", "active")
      .order("updated_at", { ascending: false })
      .limit(5000);

    const shopEntries: MetadataRoute.Sitemap = (shops ?? []).map((s) => ({
      url: `${SITE_URL}/s/${s.slug}`,
      lastModified: s.updated_at ? new Date(s.updated_at) : undefined,
      changeFrequency: "weekly",
      priority: 0.6,
    }));

    return [...staticEntries, ...shopEntries];
  } catch {
    return staticEntries;
  }
}
