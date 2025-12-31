-- Enable required extension for gen_random_uuid
create extension if not exists "pgcrypto";

-- Auth helper to read Clerk user id from JWT claims
create or replace function public.current_clerk_user_id()
returns text
language sql
stable
as $$
  select coalesce(auth.jwt() ->> 'sub', auth.jwt() ->> 'user_id');
$$;

comment on function public.current_clerk_user_id() is 'Returns the current Clerk user id from JWT claims (sub/user_id).';

-- Tables
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id text not null,
  title text not null,
  price numeric not null,
  description text,
  created_at timestamptz default now()
);

create table if not exists public.reels (
  id uuid primary key default gen_random_uuid(),
  product_id uuid references public.products(id) on delete cascade,
  video_path text not null,
  caption text,
  created_at timestamptz default now()
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  reel_id uuid references public.reels(id) on delete cascade,
  user_id text not null,
  text text not null,
  parent_comment_id uuid null references public.comments(id) on delete cascade,
  created_at timestamptz default now()
);

-- Indexes
create index if not exists reels_created_at_idx on public.reels (created_at desc);
create index if not exists comments_reel_created_at_idx on public.comments (reel_id, created_at desc);

-- Enable RLS
alter table public.products enable row level security;
alter table public.reels enable row level security;
alter table public.comments enable row level security;

-- Policies: Products
create policy "Products are readable by everyone" on public.products for select using (true);
create policy "Products insert requires auth" on public.products for insert with check (auth.role() = 'authenticated');
create policy "Products update by owner" on public.products for update using (seller_id = public.current_clerk_user_id());
create policy "Products delete by owner" on public.products for delete using (seller_id = public.current_clerk_user_id());

-- Policies: Reels (ownership inherited from product seller)
create policy "Reels are readable by everyone" on public.reels for select using (true);
create policy "Reels insert by product owner" on public.reels
  for insert
  with check (
    exists (
      select 1 from public.products p
      where p.id = reels.product_id and p.seller_id = public.current_clerk_user_id()
    )
  );
create policy "Reels update by product owner" on public.reels
  for update using (
    exists (
      select 1 from public.products p
      where p.id = reels.product_id and p.seller_id = public.current_clerk_user_id()
    )
  );
create policy "Reels delete by product owner" on public.reels
  for delete using (
    exists (
      select 1 from public.products p
      where p.id = reels.product_id and p.seller_id = public.current_clerk_user_id()
    )
  );

-- Policies: Comments
create policy "Comments are readable by everyone" on public.comments for select using (true);
create policy "Comments insert requires auth" on public.comments for insert with check (user_id = public.current_clerk_user_id());
create policy "Comments update by owner" on public.comments for update using (user_id = public.current_clerk_user_id());
create policy "Comments delete by owner" on public.comments for delete using (user_id = public.current_clerk_user_id());
