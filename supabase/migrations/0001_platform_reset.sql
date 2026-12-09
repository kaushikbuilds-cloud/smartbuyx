-- ============================================================================
-- SmartBuyX v2: multi-vendor shop-subscription marketplace.
-- This REPLACES the previous construction/e-commerce schema entirely.
-- `drop schema public cascade` removes every old table, type, function and
-- policy in one shot rather than enumerating them (safer than risking a
-- forgotten table left behind) -- this is destructive and irreversible.
-- ============================================================================
drop schema public cascade;
create schema public;
grant usage on schema public to postgres, anon, authenticated, service_role;
grant all on schema public to postgres, service_role;

-- ============================================================================
-- Auth model: Clerk (not Supabase Auth). The anon/authenticated Postgres
-- roles are never used by the app -- every read and write goes through a
-- Next.js server action/route using the service-role client, which checks
-- Clerk's session + the ownership rules below in application code. RLS is
-- still enabled on every table as defense-in-depth (so a leaked anon key
-- can't read anything), but deliberately carries NO policies for anon/
-- authenticated: those roles get zero access by default once RLS is on.
-- ============================================================================

create extension if not exists pgcrypto;

-- plans before profiles: profiles.pending_plan_id references it.
create table plans (
  id text primary key,                          -- 'basic' | 'pro' | 'premium'
  name text not null,
  price_paise int not null,
  trial_days int not null default 7,
  limits jsonb not null,
  -- limits shape: { "max_products": int|null (null = unlimited),
  --   "max_banners": int, "analytics": "none"|"basic"|"full",
  --   "ranking_weight": int, "custom_theme": bool, "support_tier": text }
  is_active boolean not null default true,
  sort_order int not null default 0
);

-- profiles: synced from Clerk via the /api/webhooks/clerk route (user.created
-- / user.updated / user.deleted events), not Supabase Auth.
create table profiles (
  id text primary key,                          -- Clerk user id ("user_...")
  email text,
  phone text,
  full_name text,
  role text not null default 'customer' check (role in ('customer', 'shop_owner', 'admin')),
  -- Set by /onboarding/plan before a shop exists; consumed and cleared by
  -- createShop() once the shop (and its real subscription row) is created.
  pending_plan_id text references plans(id),
  pending_trial_started_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table shops (
  id uuid primary key default gen_random_uuid(),
  owner_id text not null references profiles(id),
  slug text unique not null,
  name text not null,
  logo_url text,
  category text,
  address text,
  city text,
  phone text,
  status text not null default 'pending' check (status in ('pending', 'active', 'suspended', 'hidden')),
  plan_id text references plans(id),
  theme jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on shops (owner_id);
create index on shops (slug);
create index on shops (status, city, category);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  plan_id text not null references plans(id),
  status text not null default 'trialing' check (status in ('trialing', 'active', 'past_due', 'grace', 'cancelled')),
  trial_ends_at timestamptz,
  current_period_end timestamptz,
  grace_until timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on subscriptions (shop_id);
create index on subscriptions (status);

create table products (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  name text not null,
  description text,
  price numeric(12, 2) not null,
  images jsonb not null default '[]'::jsonb,     -- [{ "url": text }]
  category text,
  stock int not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on products (shop_id);
create index on products (shop_id, active);

create table banners (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  image_url text not null,
  link_url text,
  position int not null default 0,
  created_at timestamptz not null default now()
);
create index on banners (shop_id);

create table shop_events (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  kind text not null check (kind in ('view', 'click')),
  product_id uuid references products(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on shop_events (shop_id, created_at);

create table enquiries (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid not null references shops(id) on delete cascade,
  product_id uuid references products(id) on delete set null,
  channel text not null check (channel in ('whatsapp', 'call')),
  created_at timestamptz not null default now()
);
create index on enquiries (shop_id, created_at);

create table support_tickets (
  id uuid primary key default gen_random_uuid(),
  shop_id uuid references shops(id) on delete set null,
  raised_by text not null references profiles(id),
  subject text not null,
  message text,
  status text not null default 'open' check (status in ('open', 'in_progress', 'resolved')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on support_tickets (status);

-- PayU is a hosted/redirect checkout with no native recurring-subscription
-- API (unlike Razorpay Subscriptions) -- billing is "manual recurring": the
-- shop owner (or a reminder email/WhatsApp, not built in Phase 1) triggers a
-- PayU payment each cycle via /billing/pay/[paymentId], which extends
-- subscriptions.current_period_end by one month on success. See
-- features/billing/ and api/payu/.
create table payments (
  id uuid primary key default gen_random_uuid(),
  subscription_id uuid references subscriptions(id) on delete set null,
  payu_txnid text unique,                        -- idempotency key; also the hash-verification identity
  payu_mihpayid text,
  amount_paise int,
  status text,
  raw jsonb,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- RLS: enabled everywhere, no policies -- anon/authenticated get nothing.
-- All access is via the service-role client from trusted server code, which
-- enforces ownership (shops.owner_id = current Clerk user) and role checks
-- (profiles.role = 'admin') itself.
-- ============================================================================
alter table profiles enable row level security;
alter table plans enable row level security;
alter table shops enable row level security;
alter table subscriptions enable row level security;
alter table products enable row level security;
alter table banners enable row level security;
alter table shop_events enable row level security;
alter table enquiries enable row level security;
alter table support_tickets enable row level security;
alter table payments enable row level security;

-- Seed Phase 1 plans (prices are placeholders per the spec).
insert into plans (id, name, price_paise, trial_days, limits, sort_order) values
  ('basic', 'Basic', 29900, 7,
    '{"max_products": 20, "max_banners": 0, "analytics": "none", "ranking_weight": 1, "custom_theme": false, "support_tier": "email"}'::jsonb, 1),
  ('pro', 'Pro', 69900, 7,
    '{"max_products": 100, "max_banners": 1, "analytics": "basic", "ranking_weight": 2, "custom_theme": true, "support_tier": "priority"}'::jsonb, 2),
  ('premium', 'Premium', 149900, 7,
    '{"max_products": null, "max_banners": 5, "analytics": "full", "ranking_weight": 3, "custom_theme": true, "support_tier": "dedicated"}'::jsonb, 3);
