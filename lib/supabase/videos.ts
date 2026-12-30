import { cacheLife } from "next/cache";
import {
  SAMPLE_REVIEW_VIDEOS,
  type LinkedRestaurantSummary,
  type ReviewVideo,
  type VideoType,
} from "@/data/videos";
import { getYouTubeThumbnailUrl } from "@/lib/youtube";
import { createSupabasePublicClient } from "./server";

interface VideoQueryRow {
  id: string;
  youtube_video_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_type: VideoType;
  duration_seconds: number | null;
  published_at: string | null;
  is_featured: boolean;
  restaurant_videos: Array<{
    timestamp_seconds: number;
    is_primary: boolean;
    restaurants:
      | {
          slug: string;
          name: string;
          kai_score: number | null;
          neighborhood: string | null;
        }
      | Array<{
          slug: string;
          name: string;
          kai_score: number | null;
          neighborhood: string | null;
        }>
      | null;
  }> | null;
}

function mapVideoRow(row: VideoQueryRow): ReviewVideo {
  const linked: LinkedRestaurantSummary[] = [];

  for (const join of row.restaurant_videos ?? []) {
    const rest = Array.isArray(join.restaurants)
      ? join.restaurants[0]
      : join.restaurants;
    if (!rest) continue;

    linked.push({
      slug: rest.slug,
      name: rest.name,
      kaiScore: rest.kai_score !== null ? Number(rest.kai_score) : null,
      neighborhood: rest.neighborhood,
      timestampSeconds: join.timestamp_seconds ?? 0,
      isPrimary: Boolean(join.is_primary),
    });
  }

  return {
    id: row.id,
    youtubeVideoId: row.youtube_video_id,
    title: row.title,
    description:
      row.description ?? "Watch Kai put this local food spot to the test.",
    thumbnailUrl:
      row.thumbnail_url ?? getYouTubeThumbnailUrl(row.youtube_video_id),
    videoType: row.video_type,
    durationSeconds: row.duration_seconds,
    publishedAt: row.published_at,
    isFeatured: row.is_featured,
    restaurants: linked,
  };
}

export interface VideosQueryResult {
  videos: readonly ReviewVideo[];
  source: "supabase" | "fallback";
}

/**
 * Loads Kai's published YouTube reviews with linked restaurant metadata.
 * Falls back to SAMPLE_REVIEW_VIDEOS until videos are added to `youtube_videos`.
 */
export async function getPublishedReviewVideos(): Promise<VideosQueryResult> {
  "use cache";
  cacheLife("minutes");

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { videos: SAMPLE_REVIEW_VIDEOS, source: "fallback" };
  }

  try {
    const { data, error } = await supabase
      .from("youtube_videos")
      .select(
        `
        id,
        youtube_video_id,
        title,
        description,
        thumbnail_url,
        video_type,
        duration_seconds,
        published_at,
        is_featured,
        restaurant_videos (
          timestamp_seconds,
          is_primary,
          restaurants (
            slug,
            name,
            kai_score,
            neighborhood
          )
        )
      `
      )
      .order("published_at", { ascending: false, nullsFirst: false })
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) {
      return { videos: SAMPLE_REVIEW_VIDEOS, source: "fallback" };
    }

    const mapped = (data as unknown as VideoQueryRow[]).map(mapVideoRow);
    return { videos: mapped, source: "supabase" };
  } catch {
    return { videos: SAMPLE_REVIEW_VIDEOS, source: "fallback" };
  }
}

export interface RestaurantLinkedVideo {
  video: ReviewVideo;
  timestampSeconds: number;
  isPrimary: boolean;
}

/**
 * Loads YouTube review videos linked to a specific restaurant slug.
 */
export async function getVideosForRestaurant(
  restaurantSlug: string
): Promise<RestaurantLinkedVideo[]> {
  "use cache";
  cacheLife("minutes");

  const { videos } = await getPublishedReviewVideos();

  const matches: RestaurantLinkedVideo[] = [];
  for (const video of videos) {
    const link = video.restaurants.find((r) => r.slug === restaurantSlug);
    if (link) {
      matches.push({
        video,
        timestampSeconds: link.timestampSeconds,
        isPrimary: link.isPrimary,
      });
    }
  }

  return matches.sort((a, b) => Number(b.isPrimary) - Number(a.isPrimary));
}
