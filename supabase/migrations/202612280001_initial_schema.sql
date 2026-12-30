-- KaiBigBackEats Initial Database Schema
-- PostgreSQL + PostGIS + Row Level Security (RLS)
-- Launch Market: Omaha, Nebraska (Multi-City Architecture from Day 1)

-- ---------------------------------------------------------------------------
-- 1. Extensions
-- ---------------------------------------------------------------------------
create extension if not exists pgcrypto;
create extension if not exists postgis;
create extension if not exists pg_trgm;

-- ---------------------------------------------------------------------------
-- 2. Utility Trigger Function: updated_at
-- ---------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- 3. Core Tables
-- ---------------------------------------------------------------------------

-- 3.1 Cities (Multi-city architecture; Omaha seeded first)
create table if not exists public.cities (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  state_code text not null,
  country_code text not null default 'US',
  center_location geography(Point, 4326) not null,
  default_zoom integer not null default 12,
  hero_image_url text,
  is_active boolean not null default false,
  launch_order integer not null default 100,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists cities_active_order_idx
  on public.cities (is_active, launch_order);

-- 3.2 BigBacker User Profiles (1-to-1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique,
  display_name text,
  avatar_url text,
  bio text,
  home_city_id uuid references public.cities(id) on delete set null,
  role text not null default 'user'
    check (role in ('user', 'verified_bigbacker', 'moderator', 'admin')),
  review_count integer not null default 0,
  submission_count integer not null default 0,
  helpful_votes_received integer not null default 0,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3.3 Categories
create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  icon text,
  sort_order integer not null default 0
);

create index if not exists categories_sort_order_idx
  on public.categories (sort_order);

-- 3.4 Restaurants
create table if not exists public.restaurants (
  id uuid primary key default gen_random_uuid(),
  city_id uuid not null references public.cities(id) on delete restrict,
  slug text not null unique,
  name text not null,
  description text,
  cuisine text,
  price_tier smallint not null default 2 check (price_tier between 1 and 4),
  address_line1 text,
  neighborhood text,
  postal_code text,
  location geography(Point, 4326),
  phone text,
  website_url text,
  menu_url text,
  instagram_handle text,
  hours_json jsonb,
  cover_image_url text,
  must_order_dishes text[] not null default '{}',
  editorial_tag text
    check (
      editorial_tag is null
      or editorial_tag in (
        'KAI APPROVED',
        'HIDDEN GEM',
        'BIGBACK PICK',
        'COMMUNITY PICK'
      )
    ),
  kai_score numeric(3, 1) check (kai_score is null or (kai_score >= 0.0 and kai_score <= 10.0)),
  kai_verdict text,
  kai_reviewed_at timestamptz,
  community_score numeric(3, 1) check (community_score is null or (community_score >= 0.0 and community_score <= 10.0)),
  review_count integer not null default 0,
  is_featured boolean not null default false,
  is_sponsored boolean not null default false,
  status text not null default 'published'
    check (status in ('draft', 'published', 'archived')),
  submitted_by uuid references public.profiles(id) on delete set null,
  search_vector tsvector generated always as (
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(cuisine, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(neighborhood, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'C')
  ) stored,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists restaurants_city_status_idx
  on public.restaurants (city_id, status);
create index if not exists restaurants_location_gist_idx
  on public.restaurants using gist (location);
create index if not exists restaurants_search_vector_gin_idx
  on public.restaurants using gin (search_vector);
create index if not exists restaurants_name_trgm_idx
  on public.restaurants using gin (name gin_trgm_ops);

drop trigger if exists restaurants_set_updated_at on public.restaurants;
create trigger restaurants_set_updated_at
  before update on public.restaurants
  for each row execute function public.set_updated_at();

-- 3.5 Restaurant <-> Categories Join Table
create table if not exists public.restaurant_categories (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (restaurant_id, category_id)
);

create index if not exists restaurant_categories_category_idx
  on public.restaurant_categories (category_id);

-- 3.6 YouTube Videos (Kai's Reviews)
create table if not exists public.youtube_videos (
  id uuid primary key default gen_random_uuid(),
  youtube_video_id text not null unique,
  title text not null,
  description text,
  thumbnail_url text,
  video_type text not null default 'long_form'
    check (video_type in ('long_form', 'short')),
  duration_seconds integer,
  published_at timestamptz,
  is_featured boolean not null default false,
  created_at timestamptz not null default timezone('utc', now())
);

-- 3.7 Restaurant <-> YouTube Videos Join Table (supports multi-stop food tours)
create table if not exists public.restaurant_videos (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  video_id uuid not null references public.youtube_videos(id) on delete cascade,
  timestamp_seconds integer not null default 0 check (timestamp_seconds >= 0),
  is_primary boolean not null default false,
  primary key (restaurant_id, video_id)
);

-- 3.8 Community Reviews (Weighted BigBack Score)
create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  flavor_score numeric(3, 1) not null check (flavor_score >= 1.0 and flavor_score <= 10.0),
  portion_score numeric(3, 1) not null check (portion_score >= 1.0 and portion_score <= 10.0),
  value_score numeric(3, 1) not null check (value_score >= 1.0 and value_score <= 10.0),
  vibe_score numeric(3, 1) not null check (vibe_score >= 1.0 and vibe_score <= 10.0),
  overall_score numeric(3, 1) generated always as (
    round((flavor_score * 0.45 + portion_score * 0.25 + value_score * 0.15 + vibe_score * 0.15)::numeric, 1)
  ) stored,
  body text,
  must_order_dish text,
  visit_type text not null default 'dine_in'
    check (visit_type in ('dine_in', 'takeout', 'delivery', 'food_truck')),
  helpful_count integer not null default 0,
  status text not null default 'published'
    check (status in ('published', 'flagged', 'hidden')),
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now()),
  unique (restaurant_id, user_id)
);

create index if not exists reviews_restaurant_status_idx
  on public.reviews (restaurant_id, status);
create index if not exists reviews_user_idx
  on public.reviews (user_id);

drop trigger if exists reviews_set_updated_at on public.reviews;
create trigger reviews_set_updated_at
  before update on public.reviews
  for each row execute function public.set_updated_at();

-- 3.9 Saved Restaurants
create table if not exists public.saved_restaurants (
  user_id uuid not null references public.profiles(id) on delete cascade,
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  primary key (user_id, restaurant_id)
);

-- 3.10 Restaurant Submissions ("Suggest a Hidden Gem")
create table if not exists public.restaurant_submissions (
  id uuid primary key default gen_random_uuid(),
  submitted_by uuid not null references public.profiles(id) on delete cascade,
  city_id uuid not null references public.cities(id) on delete restrict,
  name text not null,
  address text,
  neighborhood text,
  category_suggestion text,
  cuisine text,
  price_tier smallint check (price_tier is null or (price_tier between 1 and 4)),
  pitch text,
  must_order_dish text,
  reference_url text,
  photo_url text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected', 'merged')),
  reviewed_by uuid references public.profiles(id) on delete set null,
  moderation_note text,
  approved_restaurant_id uuid references public.restaurants(id) on delete set null,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create index if not exists restaurant_submissions_status_idx
  on public.restaurant_submissions (status, created_at desc);

drop trigger if exists restaurant_submissions_set_updated_at on public.restaurant_submissions;
create trigger restaurant_submissions_set_updated_at
  before update on public.restaurant_submissions
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------------
-- 4. Automated Business Logic Functions & Triggers
-- ---------------------------------------------------------------------------

-- 4.1 Auto-create profile when a new auth user signs up
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base_username text;
  default_city_id uuid;
begin
  base_username := regexp_replace(
    lower(coalesce(new.raw_user_meta_data ->> 'username', split_part(new.email, '@', 1), 'bigbacker')),
    '[^a-z0-9_]',
    '',
    'g'
  );
  if length(base_username) < 3 then
    base_username := 'bigbacker';
  end if;

  select id into default_city_id
  from public.cities
  where slug = 'omaha'
  limit 1;

  insert into public.profiles (id, username, display_name, home_city_id)
  values (
    new.id,
    base_username || '_' || substr(replace(new.id::text, '-', ''), 1, 6),
    coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name', base_username),
    default_city_id
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 4.2 Auto-recalculate restaurant community_score & review_count
create or replace function public.recalculate_restaurant_score()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_restaurant_id uuid;
begin
  target_restaurant_id := coalesce(new.restaurant_id, old.restaurant_id);

  update public.restaurants r
  set
    community_score = stats.avg_score,
    review_count = stats.total_reviews
  from (
    select
      round(avg(overall_score)::numeric, 1) as avg_score,
      count(*)::integer as total_reviews
    from public.reviews
    where restaurant_id = target_restaurant_id
      and status = 'published'
  ) as stats
  where r.id = target_restaurant_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists reviews_recalculate_score on public.reviews;
create trigger reviews_recalculate_score
  after insert or update or delete on public.reviews
  for each row execute function public.recalculate_restaurant_score();

-- 4.3 RBAC Helpers for RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role = 'admin'
  );
$$;

create or replace function public.is_admin_or_moderator()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.profiles
    where id = auth.uid()
      and role in ('admin', 'moderator')
  );
$$;

-- 4.4 PostGIS "Near Me" RPC Function
create or replace function public.search_restaurants_nearby(
  p_lat double precision,
  p_lng double precision,
  p_radius_meters double precision default 16093.4,
  p_city_slug text default null,
  p_limit integer default 50
)
returns table (
  id uuid,
  slug text,
  name text,
  neighborhood text,
  cuisine text,
  price_tier smallint,
  kai_score numeric(3, 1),
  community_score numeric(3, 1),
  review_count integer,
  editorial_tag text,
  cover_image_url text,
  distance_miles numeric(6, 2)
)
language sql
stable
as $$
  select
    r.id,
    r.slug,
    r.name,
    r.neighborhood,
    r.cuisine,
    r.price_tier,
    r.kai_score,
    r.community_score,
    r.review_count,
    r.editorial_tag,
    r.cover_image_url,
    round((st_distance(r.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography) / 1609.344)::numeric, 2) as distance_miles
  from public.restaurants r
  join public.cities c on c.id = r.city_id
  where r.status = 'published'
    and c.is_active = true
    and r.location is not null
    and (p_city_slug is null or c.slug = p_city_slug)
    and st_dwithin(r.location, st_setsrid(st_makepoint(p_lng, p_lat), 4326)::geography, p_radius_meters)
  order by distance_miles asc
  limit least(greatest(p_limit, 1), 100);
$$;

-- ---------------------------------------------------------------------------
-- 5. Row Level Security (RLS)
-- ---------------------------------------------------------------------------

alter table public.cities enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.restaurants enable row level security;
alter table public.restaurant_categories enable row level security;
alter table public.youtube_videos enable row level security;
alter table public.restaurant_videos enable row level security;
alter table public.reviews enable row level security;
alter table public.saved_restaurants enable row level security;
alter table public.restaurant_submissions enable row level security;

-- Cities Policies
drop policy if exists "Public can view active cities" on public.cities;
create policy "Public can view active cities"
  on public.cities for select
  using (is_active = true or public.is_admin());

drop policy if exists "Admins manage cities" on public.cities;
create policy "Admins manage cities"
  on public.cities for all
  using (public.is_admin())
  with check (public.is_admin());

-- Profiles Policies
drop policy if exists "Public can view profiles" on public.profiles;
create policy "Public can view profiles"
  on public.profiles for select
  using (true);

drop policy if exists "Users can update own profile without escalating role" on public.profiles;
create policy "Users can update own profile without escalating role"
  on public.profiles for update
  using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select p.role from public.profiles p where p.id = auth.uid())
  );

drop policy if exists "Admins can update any profile" on public.profiles;
create policy "Admins can update any profile"
  on public.profiles for update
  using (public.is_admin())
  with check (public.is_admin());

-- Categories Policies
drop policy if exists "Public can view categories" on public.categories;
create policy "Public can view categories"
  on public.categories for select
  using (true);

drop policy if exists "Admins manage categories" on public.categories;
create policy "Admins manage categories"
  on public.categories for all
  using (public.is_admin())
  with check (public.is_admin());

-- Restaurants Policies
drop policy if exists "Public can view published restaurants" on public.restaurants;
create policy "Public can view published restaurants"
  on public.restaurants for select
  using (status = 'published' or public.is_admin_or_moderator());

drop policy if exists "Admins and moderators manage restaurants" on public.restaurants;
create policy "Admins and moderators manage restaurants"
  on public.restaurants for all
  using (public.is_admin_or_moderator())
  with check (public.is_admin_or_moderator());

-- Restaurant Categories Policies
drop policy if exists "Public can view restaurant categories" on public.restaurant_categories;
create policy "Public can view restaurant categories"
  on public.restaurant_categories for select
  using (true);

drop policy if exists "Admins and moderators manage restaurant categories" on public.restaurant_categories;
create policy "Admins and moderators manage restaurant categories"
  on public.restaurant_categories for all
  using (public.is_admin_or_moderator())
  with check (public.is_admin_or_moderator());

-- YouTube Videos Policies
drop policy if exists "Public can view youtube videos" on public.youtube_videos;
create policy "Public can view youtube videos"
  on public.youtube_videos for select
  using (true);

drop policy if exists "Admins and moderators manage youtube videos" on public.youtube_videos;
create policy "Admins and moderators manage youtube videos"
  on public.youtube_videos for all
  using (public.is_admin_or_moderator())
  with check (public.is_admin_or_moderator());

-- Restaurant Videos Policies
drop policy if exists "Public can view restaurant videos" on public.restaurant_videos;
create policy "Public can view restaurant videos"
  on public.restaurant_videos for select
  using (true);

drop policy if exists "Admins and moderators manage restaurant videos" on public.restaurant_videos;
create policy "Admins and moderators manage restaurant videos"
  on public.restaurant_videos for all
  using (public.is_admin_or_moderator())
  with check (public.is_admin_or_moderator());

-- Reviews Policies
drop policy if exists "Public can view published reviews" on public.reviews;
create policy "Public can view published reviews"
  on public.reviews for select
  using (status = 'published' or auth.uid() = user_id or public.is_admin_or_moderator());

drop policy if exists "Authenticated users can create own reviews" on public.reviews;
create policy "Authenticated users can create own reviews"
  on public.reviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can update own reviews" on public.reviews;
create policy "Users can update own reviews"
  on public.reviews for update
  using (auth.uid() = user_id or public.is_admin_or_moderator())
  with check (auth.uid() = user_id or public.is_admin_or_moderator());

drop policy if exists "Users can delete own reviews" on public.reviews;
create policy "Users can delete own reviews"
  on public.reviews for delete
  using (auth.uid() = user_id or public.is_admin_or_moderator());

-- Saved Restaurants Policies
drop policy if exists "Users manage own saved restaurants" on public.saved_restaurants;
create policy "Users manage own saved restaurants"
  on public.saved_restaurants for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- Restaurant Submissions Policies
drop policy if exists "Users can view own submissions" on public.restaurant_submissions;
create policy "Users can view own submissions"
  on public.restaurant_submissions for select
  using (auth.uid() = submitted_by or public.is_admin_or_moderator());

drop policy if exists "Authenticated users can submit restaurants" on public.restaurant_submissions;
create policy "Authenticated users can submit restaurants"
  on public.restaurant_submissions for insert
  with check (auth.uid() = submitted_by);

drop policy if exists "Moderators and admins can update submissions" on public.restaurant_submissions;
create policy "Moderators and admins can update submissions"
  on public.restaurant_submissions for update
  using (public.is_admin_or_moderator())
  with check (public.is_admin_or_moderator());
