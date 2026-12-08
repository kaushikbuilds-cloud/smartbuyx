export type Shop = {
  id: string;
  owner_id: string;
  slug: string;
  name: string;
  logo_url: string | null;
  category: string | null;
  address: string | null;
  city: string | null;
  phone: string | null;
  status: "pending" | "active" | "suspended" | "hidden";
  plan_id: string | null;
  theme: Record<string, unknown>;
  created_at: string;
  updated_at: string;
};
