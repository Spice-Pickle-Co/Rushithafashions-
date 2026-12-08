-- Rushitha Fashions — run this whole file once in Supabase → SQL Editor, then run seed.sql.
-- Safe to re-run.

-- ───────── Tables ─────────
create table if not exists public.products (
  id             bigint generated always as identity primary key,
  name           text not null check (char_length(name) between 2 and 200),
  craft          text not null,
  occasion       text not null,
  colour         text not null,                 -- main colour name (matches COLOURS in src/data/products.js)
  accent         text not null,                 -- border / accent colour name
  fabric         text not null,
  price          integer not null check (price > 0),
  mrp            integer not null check (mrp >= price),
  badge          text,
  rating         numeric(2,1) not null default 0 check (rating between 0 and 5),
  reviews        integer not null default 0 check (reviews >= 0),
  description    text,
  image_url      text,
  alt_image_url  text,
  -- optional colour variants: [{"colour":"Blue","label":"Navy Blue","accent":"Golden","image":"/products/x.jpg"}, ...]
  variants       jsonb check (variants is null or jsonb_typeof(variants) = 'array'),
  active         boolean not null default true,
  created_at     timestamptz not null default now()
);

create table if not exists public.orders (
  id             bigint generated always as identity primary key,
  order_ref      text unique,                   -- e.g. RF-261207-0042 (shown to the customer)
  status         text not null default 'placed'
                   check (status in ('placed','confirmed','shipped','delivered','cancelled')),
  payment        text not null check (payment in ('cod','upi')),
  customer_name  text not null,
  phone          text not null,
  email          text,
  address        text not null,
  landmark       text,
  city           text not null,
  state          text not null,
  pincode        text not null,
  notes          text,
  subtotal       integer not null,
  shipping       integer not null,
  cod_fee        integer not null default 0,
  total          integer not null,
  created_at     timestamptz not null default now()
);

create table if not exists public.order_items (
  id             bigint generated always as identity primary key,
  order_id       bigint not null references public.orders(id) on delete cascade,
  product_id     bigint not null references public.products(id),
  name           text not null,                 -- snapshot, so later edits don't change old orders
  colour         text,
  price          integer not null,
  qty            integer not null check (qty between 1 and 10)
);

create table if not exists public.contact_messages (
  id             bigint generated always as identity primary key,
  name           text not null check (char_length(name) between 1 and 100),
  email          text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  order_ref      text check (char_length(order_ref) <= 40),
  message        text not null check (char_length(message) between 1 and 2000),
  created_at     timestamptz not null default now()
);

create table if not exists public.subscribers (
  email          text primary key check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  created_at     timestamptz not null default now()
);

create index if not exists order_items_order_idx on public.order_items(order_id);
create index if not exists orders_created_idx on public.orders(created_at desc);

-- ───────── Row Level Security ─────────
alter table public.products          enable row level security;
alter table public.orders            enable row level security;
alter table public.order_items       enable row level security;
alter table public.contact_messages  enable row level security;
alter table public.subscribers       enable row level security;

-- Catalogue: anyone can read active products. Edit products in the dashboard (service role).
drop policy if exists "products are public" on public.products;
create policy "products are public" on public.products for select to anon, authenticated using (active);

-- Orders and order_items: NO browser access at all (customer details stay private).
-- Orders are created only through place_order() below; you read them in the dashboard.

-- Contact form / newsletter: browser may insert, never read.
drop policy if exists "anyone can message" on public.contact_messages;
create policy "anyone can message" on public.contact_messages for insert to anon, authenticated with check (true);
drop policy if exists "anyone can subscribe" on public.subscribers;
create policy "anyone can subscribe" on public.subscribers for insert to anon, authenticated with check (true);

-- Belt and braces: strip table privileges the browser roles must not have.
revoke all on public.products, public.orders, public.order_items, public.contact_messages, public.subscribers from anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert on public.contact_messages, public.subscribers to anon, authenticated;

-- ───────── Secure checkout ─────────
-- The browser sends only product ids, colour and quantity. Prices, shipping and totals are computed here,
-- so nobody can tamper with an order's amount. Keep the constants in sync with src/config.js (STORE).
create or replace function public.place_order(p_items jsonb, p_customer jsonb, p_payment text, p_notes text default null)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c_free_above constant integer := 999;   -- STORE.freeShippingAbove
  c_ship_fee   constant integer := 79;    -- STORE.shippingFee
  c_cod_fee    constant integer := 0;     -- STORE.codFee
  v_id         bigint;
  v_ref        text;
  v_subtotal   integer := 0;
  v_found      integer := 0;
  v_shipping   integer;
  v_cod        integer;
  v_phone      text := regexp_replace(coalesce(p_customer->>'phone',''), '\D', '', 'g');
begin
  if p_payment not in ('cod','upi') then raise exception 'Invalid payment method'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) not between 1 and 30 then
    raise exception 'Your bag is empty or too large';
  end if;
  if jsonb_typeof(p_customer) is distinct from 'object' then raise exception 'Missing delivery details'; end if;

  v_phone := right(v_phone, 10);
  if v_phone !~ '^[6-9][0-9]{9}$' then raise exception 'Enter a valid 10-digit mobile number'; end if;
  if char_length(btrim(coalesce(p_customer->>'name',''))) not between 2 and 100 then raise exception 'Enter your full name'; end if;
  if char_length(btrim(coalesce(p_customer->>'address',''))) not between 3 and 250 then raise exception 'Enter your address'; end if;
  if char_length(btrim(coalesce(p_customer->>'city',''))) not between 2 and 80 then raise exception 'Enter your city'; end if;
  if char_length(btrim(coalesce(p_customer->>'state',''))) not between 2 and 80 then raise exception 'Select your state'; end if;
  if coalesce(p_customer->>'pincode','') !~ '^[0-9]{6}$' then raise exception 'Enter a 6-digit pincode'; end if;
  if char_length(coalesce(p_customer->>'email','')) > 200 or char_length(coalesce(p_customer->>'landmark','')) > 150
     or char_length(coalesce(p_notes,'')) > 500 then
    raise exception 'A field is too long';
  end if;

  -- Total each line from the products table (ignores any price the browser might send).
  select count(*), coalesce(sum(p.price * (i->>'qty')::int), 0)
    into v_found, v_subtotal
  from jsonb_array_elements(p_items) i
  join public.products p on p.id = (i->>'id')::bigint and p.active
  where (i->>'qty')::int between 1 and 10;

  if v_found <> jsonb_array_length(p_items) or v_subtotal <= 0 then
    raise exception 'Some items in your bag are no longer available. Please refresh and try again.';
  end if;

  v_shipping := case when v_subtotal >= c_free_above then 0 else c_ship_fee end;
  v_cod      := case when p_payment = 'cod' then c_cod_fee else 0 end;

  insert into public.orders(payment, customer_name, phone, email, address, landmark, city, state, pincode, notes,
                            subtotal, shipping, cod_fee, total)
  values (p_payment, btrim(p_customer->>'name'), v_phone, nullif(btrim(p_customer->>'email'),''),
          btrim(p_customer->>'address'), nullif(btrim(p_customer->>'landmark'),''),
          btrim(p_customer->>'city'), btrim(p_customer->>'state'), p_customer->>'pincode', nullif(btrim(p_notes),''),
          v_subtotal, v_shipping, v_cod, v_subtotal + v_shipping + v_cod)
  returning id into v_id;

  v_ref := 'RF-' || to_char(now() at time zone 'Asia/Kolkata', 'YYMMDD') || '-' || lpad(v_id::text, 4, '0');
  update public.orders set order_ref = v_ref where id = v_id;

  insert into public.order_items(order_id, product_id, name, colour, price, qty)
  select v_id, p.id, p.name, nullif(left(btrim(i->>'colour'), 40), ''), p.price, (i->>'qty')::int
  from jsonb_array_elements(p_items) i
  join public.products p on p.id = (i->>'id')::bigint and p.active;

  return jsonb_build_object('ref', v_ref, 'subtotal', v_subtotal, 'shipping', v_shipping, 'cod', v_cod,
                            'total', v_subtotal + v_shipping + v_cod);
end;
$$;

revoke all on function public.place_order(jsonb, jsonb, text, text) from public;
grant execute on function public.place_order(jsonb, jsonb, text, text) to anon, authenticated;
