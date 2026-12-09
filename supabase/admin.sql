-- Rushitha Fashions — ADMIN PANEL setup.
-- Run once in Supabase → SQL Editor, AFTER schema.sql. Safe to re-run.
-- Then follow STEP 2 at the bottom to make yourself an admin.

-- ───────── Who is an admin ─────────
create table if not exists public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;          -- a signed-in user may only see their own row
drop policy if exists "admins can see themselves" on public.admins;
create policy "admins can see themselves" on public.admins for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete from the browser: admins are added only here in the SQL Editor (STEP 2).

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;

-- ───────── Products: admins can add / edit / delete / hide ─────────
-- Everyone else keeps the read-only "active products" policy from schema.sql.
grant insert, update, delete on public.products to authenticated;
drop policy if exists "admin manages products" on public.products;
create policy "admin manages products" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ───────── Product photos (Storage) ─────────
-- Public bucket: photos load on the shop without a login. Only admins can upload, replace or delete.
-- Server-side limits: 2 MB per file, JPEG / PNG / WebP only. (The admin panel compresses to ~100 KB first.)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('product-images', 'product-images', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true, file_size_limit = 2097152, allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "admin reads product images"   on storage.objects;
drop policy if exists "admin uploads product images" on storage.objects;
drop policy if exists "admin updates product images" on storage.objects;
drop policy if exists "admin deletes product images" on storage.objects;
create policy "admin reads product images"   on storage.objects for select to authenticated
  using (bucket_id = 'product-images' and public.is_admin());
create policy "admin uploads product images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and public.is_admin());
create policy "admin updates product images" on storage.objects for update to authenticated
  using (bucket_id = 'product-images' and public.is_admin()) with check (bucket_id = 'product-images' and public.is_admin());
create policy "admin deletes product images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and public.is_admin());

-- ───────── STEP 2 — make yourself an admin (do this ONCE, by hand) ─────────
-- 1. Supabase → Authentication → Users → "Add user" → enter your admin email + a strong password
--    (tick "Auto Confirm User"). Never share this password or put it in the code.
-- 2. Replace the email below with that same email, remove the two leading dashes, and run just that statement:
--
-- insert into public.admins (user_id, email)
-- select id, email from auth.users where email = 'YOUR_ADMIN_EMAIL'
-- on conflict (user_id) do nothing;
--
-- 3. Supabase → Authentication → Sign In / Providers → turn OFF "Allow new users to sign up",
--    so nobody else can create accounts. (You can still add users by hand.)
