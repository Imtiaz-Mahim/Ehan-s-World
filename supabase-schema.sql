-- ==========================================
-- EHAN'S WORLD SUPABASE POSTGRESQL SCHEMA
-- Paste this script into the Supabase SQL Editor
-- ==========================================

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. SETTINGS
create table if not exists public.settings (
    id bigint primary key generated always as identity,
    store_name text not null default 'EHAN''S WORLD',
    contact_email text not null default 'vip@hans-world.com',
    contact_phone text not null default '+880 1888-999000',
    delivery_fee_inside numeric not null default 60,
    delivery_fee_outside numeric not null default 120,
    free_shipping_threshold numeric not null default 2500,
    enable_bkash boolean not null default true,
    enable_nagad boolean not null default true,
    enable_rocket boolean not null default true,
    enable_cod boolean not null default true,
    social_facebook text not null default 'https://facebook.com',
    social_instagram text not null default 'https://instagram.com',
    social_youtube text not null default 'https://youtube.com',
    banner_title text not null default 'SELECTIVE LUXURY APPAREL & BEAUTY',
    banner_subtitle text not null default 'COLLECTED DIRECTLY FROM CENTRAL HUBS IN TOKYO, MIAMI AND PARIS',
    banner_image text not null default 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1200',
    accent_color text not null default '#E2136E',
    maintenance_mode boolean not null default false,
    store_status text not null default 'Open',
    global_announcement text not null default '🎉 GRAND FESTIVE OFFER: Free Delivery Counterwide on orders above 2500 tk • Bangladesh Elite Hub',
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. USERS (Profile extension of auth.users)
create table if not exists public.users (
    id uuid primary key references auth.users(id) on delete cascade,
    full_name text not null,
    email text not null unique,
    phone text,
    avatar_url text default 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=200',
    role text not null default 'customer' check (role in ('customer', 'admin')),
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. CATEGORIES
create table if not exists public.categories (
    id bigint primary key generated always as identity,
    name text not null unique,
    slug text not null unique,
    description text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. PRODUCTS
create table if not exists public.products (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    slug text not null unique,
    description text not null,
    long_description text,
    category_id bigint references public.categories(id) on delete set null,
    brand text default 'EHAN''S WORLD',
    sku text not null unique,
    price numeric not null check (price >= 0),
    discount_price numeric not null check (discount_price >= 0),
    stock_quantity integer not null default 0 check (stock_quantity >= 0),
    featured boolean not null default false,
    trending boolean not null default false,
    best_seller boolean not null default false,
    status text not null default 'active' check (status in ('active', 'inactive', 'draft')),
    thumbnail text not null,
    images text[] not null default '{}'::text[],
    is_preorder boolean not null default false,
    is_coming_soon boolean not null default false,
    is_age_restricted boolean not null default false,
    flash_sale_end timestamp with time zone,
    tags text[] not null default '{}'::text[],
    subcategories text[] not null default '{}'::text[],
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    constraint check_discount check (discount_price <= price)
);

-- 5. PRODUCT_VARIANTS
create table if not exists public.product_variants (
    id uuid primary key default gen_random_uuid(),
    product_id uuid references public.products(id) on delete cascade not null,
    variant_name text not null, -- 'color', 'size', 'storage'
    variant_value text not null, -- 'Standard Matte', 'Large', '256GB'
    additional_price numeric not null default 0,
    stock_quantity integer not null default 0 check (stock_quantity >= 0),
    image_url text,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. REVIEWS
create table if not exists public.reviews (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    product_id uuid references public.products(id) on delete cascade not null,
    rating integer not null check (rating >= 1 and rating <= 5),
    comment text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. CART_ITEMS
create table if not exists public.cart_items (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    product_id uuid references public.products(id) on delete cascade not null,
    quantity integer not null default 1 check (quantity > 0),
    selected_variant_id uuid references public.product_variants(id) on delete set null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, product_id, selected_variant_id)
);

-- 8. WISHLIST_ITEMS
create table if not exists public.wishlist_items (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    product_id uuid references public.products(id) on delete cascade not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null,
    unique(user_id, product_id)
);

-- 9. COUPONS
create table if not exists public.coupons (
    id bigint primary key generated always as identity,
    code text not null unique,
    type text not null default 'percentage' check (type in ('percentage', 'fixed', 'free_shipping')),
    value numeric not null check (value >= 0),
    expiry_date timestamp with time zone not null,
    minimum_order numeric not null default 0 check (minimum_order >= 0),
    usage_limit integer,
    used_count integer not null default 0 check (used_count >= 0),
    active boolean not null default true,
    category_restrictions bigint[] default '{}'::bigint[],
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 10. ORDERS
create table if not exists public.orders (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete set null,
    tracking_id text not null unique,
    payment_method text not null, -- 'Cash on Delivery', 'bKash', 'Nagad', 'Rocket'
    payment_status text not null default 'Pending' check (payment_status in ('Pending', 'Paid', 'Refunded')),
    delivery_status text not null default 'Processing' check (delivery_status in ('Processing', 'Shipped', 'Delivered', 'Cancelled')),
    subtotal numeric not null check (subtotal >= 0),
    delivery_fee numeric not null check (delivery_fee >= 0),
    discount_amount numeric not null default 0 check (discount_amount >= 0),
    total_amount numeric not null check (total_amount >= 0),
    shipping_address jsonb not null, -- Full address detail structure
    estimated_delivery text,
    internal_notes text,
    coupon_applied text references public.coupons(code) on delete set null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 11. ORDER_ITEMS
create table if not exists public.order_items (
    id uuid primary key default gen_random_uuid(),
    order_id uuid references public.orders(id) on delete cascade not null,
    product_id uuid references public.products(id) on delete set null,
    quantity integer not null check (quantity > 0),
    unit_price numeric not null check (unit_price >= 0),
    variant_data jsonb, -- Cached details about variant selected
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 12. BANNERS
create table if not exists public.banners (
    id bigint primary key generated always as identity,
    title text not null,
    subtitle text,
    image_url text not null,
    redirect_url text,
    sort_order integer not null default 0,
    active boolean not null default true,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 13. NOTIFICATIONS
create table if not exists public.notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade, -- Nullable for global announcements
    title text not null,
    message text not null,
    type text not null default 'info' check (type in ('order', 'payment', 'stock', 'sale', 'system', 'info')),
    read boolean not null default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 14. ADDRESSES (Address Book)
create table if not exists public.addresses (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    name text not null,
    phone text not null,
    district text not null,
    area text not null,
    postal_code text,
    full_address text not null,
    is_default boolean not null default false,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 15. SUPPORT_TICKETS
create table if not exists public.support_tickets (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    subject text not null,
    priority text not null default 'medium' check (priority in ('low', 'medium', 'high')),
    status text not null default 'open' check (status in ('open', 'in_progress', 'resolved', 'closed')),
    message text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- ==========================================
-- ROW LEVEL SECURITY (RLS) FOR MULTI-TENANCY
-- ==========================================

alter table public.settings enable row level security;
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;
alter table public.reviews enable row level security;
alter table public.cart_items enable row level security;
alter table public.wishlist_items enable row level security;
alter table public.coupons enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.banners enable row level security;
alter table public.notifications enable row level security;
alter table public.addresses enable row level security;
alter table public.support_tickets enable row level security;

-- 1. Settings Policy
create policy "Allow public view settings" on public.settings for select using (true);
create policy "Allow admin write settings" on public.settings for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 2. Users Profile Policy
create policy "Allow users view own profile" on public.users for select using (id = auth.uid());
create policy "Allow users update own profile" on public.users for update using (id = auth.uid());
create policy "Allow admin all access profiles" on public.users for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 3. Categories Policy
create policy "Allow public view categories" on public.categories for select using (true);
create policy "Allow admin master categories" on public.categories for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 4. Products Policy
create policy "Allow public view active products" on public.products for select using (status = 'active');
create policy "Allow admin master products" on public.products for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 5. Product Variants Policy
create policy "Allow public view variants" on public.product_variants for select using (true);
create policy "Allow admin master variants" on public.product_variants for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 6. Reviews Policy
create policy "Allow public view reviews" on public.reviews for select using (true);
create policy "Allow authenticated create review" on public.reviews for insert with check (auth.uid() = user_id);
create policy "Allow users delete own review" on public.reviews for delete using (auth.uid() = user_id);

-- 7. Cart Items Policy
create policy "Allow user access own cart" on public.cart_items for all using (auth.uid() = user_id);

-- 8. Wishlist Policy
create policy "Allow user access own wishlist" on public.wishlist_items for all using (auth.uid() = user_id);

-- 9. Coupons Policy
create policy "Allow users view coupons" on public.coupons for select using (active = true);
create policy "Allow admin master coupons" on public.coupons for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 10. Orders Policy
create policy "Allow users view own orders" on public.orders for select using (auth.uid() = user_id);
create policy "Allow users create own orders" on public.orders for insert with check (auth.uid() = user_id);
create policy "Allow admin manage all orders" on public.orders for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 11. Order Items Policy
create policy "Allow users view order details" on public.order_items for select using (
    exists (select 1 from public.orders where orders.id = order_items.order_id and orders.user_id = auth.uid())
);
create policy "Allow admin edit order details" on public.order_items for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 12. Banners Policy
create policy "Allow public view banners" on public.banners for select using (active = true);
create policy "Allow admin edit banners" on public.banners for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 13. Notifications Policy
create policy "Allow user view own notifications" on public.notifications for select using (user_id = auth.uid() or user_id is null);
create policy "Allow user update own notifications" on public.notifications for update using (user_id = auth.uid());
create policy "Allow admin manage all notifications" on public.notifications for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- 14. Addresses Policy
create policy "Allow user access own addresses" on public.addresses for all using (auth.uid() = user_id);

-- 15. Support Tickets Policy
create policy "Allow user access own support tickets" on public.support_tickets for all using (auth.uid() = user_id);
create policy "Allow admin manage tickets" on public.support_tickets for all using (
    exists (select 1 from public.users where users.id = auth.uid() and users.role = 'admin')
);

-- ==========================================
-- REALTIME REPLICA PUBLICATION
-- ==========================================
alter publication supabase_realtime add table public.products;
alter publication supabase_realtime add table public.cart_items;
alter publication supabase_realtime add table public.wishlist_items;
alter publication supabase_realtime add table public.orders;
alter publication supabase_realtime add table public.notifications;
alter publication supabase_realtime add table public.settings;
