import { cacheLife } from "next/cache";
import { createSupabasePublicClient } from "./server";
import type { ProfileRow } from "./types";

export interface CommunityReviewFeedItem {
  id: string;
  overallScore: number;
  flavorScore: number;
  portionScore: number;
  valueScore: number;
  vibeScore: number;
  body: string | null;
  mustOrderDish: string | null;
  visitType: string;
  createdAt: string;
  authorUsername: string;
  authorDisplayName: string;
  restaurantSlug: string;
  restaurantName: string;
  restaurantNeighborhood: string | null;
}

export interface DiscoveredSpotSummary {
  id: string;
  slug: string;
  name: string;
  neighborhood: string | null;
  kaiScore: number | null;
  communityScore: number | null;
  coverImageUrl: string | null;
}

export interface BigBackerProfileData {
  profile: ProfileRow;
  reviews: CommunityReviewFeedItem[];
  discoveredSpots: DiscoveredSpotSummary[];
}

export interface CommunityHubData {
  leaderboard: ProfileRow[];
  recentReviews: CommunityReviewFeedItem[];
  totalBigBackers: number;
  totalReviews: number;
}

interface RawFeedRow {
  id: string;
  overall_score: number;
  flavor_score: number;
  portion_score: number;
  value_score: number;
  vibe_score: number;
  body: string | null;
  must_order_dish: string | null;
  visit_type: string;
  created_at: string;
  profiles:
    | { username: string; display_name: string | null }
    | Array<{ username: string; display_name: string | null }>
    | null;
  restaurants:
    | { slug: string; name: string; neighborhood: string | null }
    | Array<{ slug: string; name: string; neighborhood: string | null }>
    | null;
}

function mapFeedRow(row: RawFeedRow): CommunityReviewFeedItem | null {
  const profile = Array.isArray(row.profiles) ? row.profiles[0] : row.profiles;
  const restaurant = Array.isArray(row.restaurants)
    ? row.restaurants[0]
    : row.restaurants;

  if (!restaurant) return null;

  return {
    id: row.id,
    overallScore: Number(row.overall_score),
    flavorScore: Number(row.flavor_score),
    portionScore: Number(row.portion_score),
    valueScore: Number(row.value_score),
    vibeScore: Number(row.vibe_score),
    body: row.body,
    mustOrderDish: row.must_order_dish,
    visitType: row.visit_type,
    createdAt: row.created_at,
    authorUsername: profile?.username ?? "bigbacker",
    authorDisplayName: profile?.display_name || profile?.username || "BigBacker",
    restaurantSlug: restaurant.slug,
    restaurantName: restaurant.name,
    restaurantNeighborhood: restaurant.neighborhood,
  };
}

export async function getBigBackerProfile(
  username: string
): Promise<BigBackerProfileData | null> {
  "use cache";
  cacheLife("minutes");

  const supabase = createSupabasePublicClient();
  if (!supabase) return null;

  const { data: profileData, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("username", username)
    .maybeSingle();

  if (error || !profileData) return null;

  const profile = profileData as ProfileRow;

  const [reviewsRes, spotsRes] = await Promise.all([
    supabase
      .from("reviews")
      .select(
        `
        id,
        overall_score,
        flavor_score,
        portion_score,
        value_score,
        vibe_score,
        body,
        must_order_dish,
        visit_type,
        created_at,
        profiles ( username, display_name ),
        restaurants ( slug, name, neighborhood )
      `
      )
      .eq("user_id", profile.id)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("restaurants")
      .select(
        "id, slug, name, neighborhood, kai_score, community_score, cover_image_url"
      )
      .eq("submitted_by", profile.id)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  const reviews = ((reviewsRes.data ?? []) as unknown as RawFeedRow[])
    .map(mapFeedRow)
    .filter((item): item is CommunityReviewFeedItem => item !== null);

  const discoveredSpots: DiscoveredSpotSummary[] = (spotsRes.data ?? []).map(
    (s) => ({
      id: s.id as string,
      slug: s.slug as string,
      name: s.name as string,
      neighborhood: (s.neighborhood as string | null) ?? null,
      kaiScore: s.kai_score !== null ? Number(s.kai_score) : null,
      communityScore:
        s.community_score !== null ? Number(s.community_score) : null,
      coverImageUrl: (s.cover_image_url as string | null) ?? null,
    })
  );

  return { profile, reviews, discoveredSpots };
}

export async function getCommunityHubData(): Promise<CommunityHubData> {
  "use cache";
  cacheLife("minutes");

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return {
      leaderboard: [],
      recentReviews: [],
      totalBigBackers: 0,
      totalReviews: 0,
    };
  }

  const [profilesRes, reviewsRes, profilesCountRes, reviewsCountRes] =
    await Promise.all([
      supabase
        .from("profiles")
        .select("*")
        .order("review_count", { ascending: false })
        .order("submission_count", { ascending: false })
        .order("created_at", { ascending: true })
        .limit(10),
      supabase
        .from("reviews")
        .select(
          `
          id,
          overall_score,
          flavor_score,
          portion_score,
          value_score,
          vibe_score,
          body,
          must_order_dish,
          visit_type,
          created_at,
          profiles ( username, display_name ),
          restaurants ( slug, name, neighborhood )
        `
        )
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(12),
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase
        .from("reviews")
        .select("id", { count: "exact", head: true })
        .eq("status", "published"),
    ]);

  const recentReviews = ((reviewsRes.data ?? []) as unknown as RawFeedRow[])
    .map(mapFeedRow)
    .filter((item): item is CommunityReviewFeedItem => item !== null);

  return {
    leaderboard: (profilesRes.data ?? []) as ProfileRow[],
    recentReviews,
    totalBigBackers: profilesCountRes.count ?? 0,
    totalReviews: reviewsCountRes.count ?? 0,
  };
}
