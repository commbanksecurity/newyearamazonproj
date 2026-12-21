-- ============================================================
-- My_Amazon (Lightweight Next.js + Supabase + Stripe) Schema
-- Run this SQL once in your Supabase SQL Editor
-- ============================================================

-- 1. Products table (supports 3,000+ products with full-text search & fast filters)
create table if not exists public.products (
  id text primary key,
  slug text unique not null,
  name text not null,
  brand text not null,
  category text not null,
  category_slug text not null,
  subcategory text not null,
  price numeric(10, 2) not null,
  original_price numeric(10, 2),
  discount_percent integer not null default 0,
  rating numeric(2, 1) not null default 4.5,
  review_count integer not null default 0,
  bought_past_month text not null default '100+ bought in past month',
  is_deal boolean not null default false,
  is_best_seller boolean not null default false,
  is_prime boolean not null default true,
  image_url text not null,
  images jsonb not null default '[]'::jsonb,
  description text not null,
  features jsonb not null default '[]'::jsonb,
  specs jsonb not null default '{}'::jsonb,
  stock integer not null default 50,
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(brand, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(category, '') || ' ' || coalesce(subcategory, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'D')
  ) stored,
  created_at timestamptz not null default now()
);

create index if not exists idx_products_category_slug on public.products (category_slug);
create index if not exists idx_products_subcategory on public.products (subcategory);
create index if not exists idx_products_price on public.products (price);
create index if not exists idx_products_rating on public.products (rating desc);
create index if not exists idx_products_is_deal on public.products (is_deal) where is_deal = true;
create index if not exists idx_products_is_best_seller on public.products (is_best_seller) where is_best_seller = true;
create index if not exists idx_products_search_vector on public.products using gin (search_vector);

-- 2. Guest Orders table (Stripe Checkout + Webhook updates)
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text unique not null,
  customer_name text not null,
  customer_email text not null,
  customer_phone text not null default '',
  address_line1 text not null,
  address_line2 text,
  city text not null,
  state text not null,
  postal_code text not null,
  country text not null default 'US',
  subtotal numeric(10, 2) not null,
  shipping_cost numeric(10, 2) not null default 0,
  tax numeric(10, 2) not null default 0,
  total numeric(10, 2) not null,
  status text not null default 'PENDING' check (status in ('PENDING', 'PAID', 'CANCELLED')),
  stripe_session_id text unique,
  created_at timestamptz not null default now()
);

create index if not exists idx_orders_email on public.orders (lower(customer_email));
create index if not exists idx_orders_stripe_session on public.orders (stripe_session_id);
create index if not exists idx_orders_created_at on public.orders (created_at desc);

-- 3. Order Items table
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null,
  product_name text not null,
  product_image text not null,
  unit_price numeric(10, 2) not null,
  quantity integer not null check (quantity > 0)
);

create index if not exists idx_order_items_order_id on public.order_items (order_id);

-- 4. Permissions & Row Level Security (RLS)
grant usage on schema public to anon, authenticated, service_role;
grant select on table public.products to anon, authenticated;
grant all privileges on table public.products, public.orders, public.order_items to service_role;

alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;

-- Public read access for product catalog
drop policy if exists "Products are publicly readable" on public.products;
create policy "Products are publicly readable"
  on public.products for select
  using (true);

-- Orders and order_items are read/written exclusively by our Next.js server API routes
-- using SUPABASE_SERVICE_ROLE_KEY (which bypasses RLS safely on the server).
