-- KaiBigBackEats Community Pack Migration
-- Adds review_photos table, Supabase Storage bucket for food photos,
-- and automatic profile stats triggers (review_count, submission_count).

-- ---------------------------------------------------------------------------
-- 1. Review Photos Table
-- ---------------------------------------------------------------------------
create table if not exists public.review_photos (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  storage_path text not null,
  caption text,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists review_photos_review_idx
  on public.review_photos (review_id);

alter table public.review_photos enable row level security;

drop policy if exists "Public can view review photos" on public.review_photos;
create policy "Public can view review photos"
  on public.review_photos for select
  using (true);

drop policy if exists "Authenticated users can add photos to own reviews" on public.review_photos;
create policy "Authenticated users can add photos to own reviews"
  on public.review_photos for insert
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete own review photos" on public.review_photos;
create policy "Users can delete own review photos"
  on public.review_photos for delete
  using (auth.uid() = user_id or public.is_admin_or_moderator());

grant select on public.review_photos to anon, authenticated;
grant insert, delete on public.review_photos to authenticated;

-- ---------------------------------------------------------------------------
-- 2. Automatic Profile Stats Triggers
-- ---------------------------------------------------------------------------
create or replace function public.sync_profile_review_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user_id uuid;
begin
  target_user_id := coalesce(new.user_id, old.user_id);

  update public.profiles p
  set review_count = (
    select count(*)::integer
    from public.reviews r
    where r.user_id = target_user_id
      and r.status = 'published'
  )
  where p.id = target_user_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists reviews_sync_profile_count on public.reviews;
create trigger reviews_sync_profile_count
  after insert or update or delete on public.reviews
  for each row execute function public.sync_profile_review_count();

create or replace function public.sync_profile_submission_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  target_user_id uuid;
begin
  target_user_id := coalesce(new.submitted_by, old.submitted_by);
  if target_user_id is null then
    return coalesce(new, old);
  end if;

  update public.profiles p
  set submission_count = (
    select count(*)::integer
    from public.restaurant_submissions s
    where s.submitted_by = target_user_id
      and s.status = 'approved'
  )
  where p.id = target_user_id;

  return coalesce(new, old);
end;
$$;

drop trigger if exists submissions_sync_profile_count on public.restaurant_submissions;
create trigger submissions_sync_profile_count
  after insert or update or delete on public.restaurant_submissions
  for each row execute function public.sync_profile_submission_count();

-- Backfill counts for any existing reviews/submissions
update public.profiles p
set
  review_count = (
    select count(*)::integer from public.reviews r
    where r.user_id = p.id and r.status = 'published'
  ),
  submission_count = (
    select count(*)::integer from public.restaurant_submissions s
    where s.submitted_by = p.id and s.status = 'approved'
  );

-- ---------------------------------------------------------------------------
-- 3. Supabase Storage Bucket: review-photos (5MB max, images only)
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'review-photos',
  'review-photos',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update set
  public = true,
  file_size_limit = 5242880,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

drop policy if exists "Public can view review-photos bucket" on storage.objects;
create policy "Public can view review-photos bucket"
  on storage.objects for select
  using (bucket_id = 'review-photos');

drop policy if exists "Users can upload to own folder in review-photos" on storage.objects;
create policy "Users can upload to own folder in review-photos"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'review-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

drop policy if exists "Users can delete own files in review-photos" on storage.objects;
create policy "Users can delete own files in review-photos"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'review-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );
