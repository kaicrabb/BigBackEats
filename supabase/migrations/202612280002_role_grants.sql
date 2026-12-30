-- KaiBigBackEats Role Grants Migration
-- Grants table-level privileges to Supabase `anon` and `authenticated` roles.
-- Row Level Security (RLS) policies defined in 202612280001_initial_schema.sql
-- remain enforced on every table and strictly control row access.

grant usage on schema public to anon, authenticated;

-- Public read access (filtered by RLS policies)
grant select on
  public.cities,
  public.categories,
  public.restaurants,
  public.restaurant_categories,
  public.youtube_videos,
  public.restaurant_videos,
  public.profiles,
  public.reviews
to anon, authenticated;

-- Authenticated user writes (strictly scoped by RLS policies)
grant insert, update, delete on
  public.reviews,
  public.saved_restaurants
to authenticated;

grant select, insert, update on
  public.restaurant_submissions
to authenticated;

grant update on public.profiles to authenticated;

-- Admin / moderator table privileges (strictly gated by is_admin / is_admin_or_moderator RLS policies)
grant insert, update, delete on
  public.cities,
  public.categories,
  public.restaurants,
  public.restaurant_categories,
  public.youtube_videos,
  public.restaurant_videos
to authenticated;

-- PostGIS proximity search RPC
grant execute on function public.search_restaurants_nearby(
  double precision,
  double precision,
  double precision,
  text,
  integer
) to anon, authenticated;
