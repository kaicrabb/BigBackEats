import type { EditorialTag, PriceTier } from "@/data/restaurants";

export interface CityRow {
  id: string;
  slug: string;
  name: string;
  state_code: string;
  country_code: string;
  default_zoom: number;
  hero_image_url: string | null;
  is_active: boolean;
  launch_order: number;
  created_at: string;
  centerLat?: number;
  centerLng?: number;
}

export interface CategoryRow {
  id: string;
  slug: string;
  name: string;
  icon: string | null;
  sort_order: number;
}

export interface RestaurantRow {
  id: string;
  city_id: string;
  slug: string;
  name: string;
  description: string | null;
  cuisine: string | null;
  price_tier: number;
  address_line1: string | null;
  neighborhood: string | null;
  postal_code: string | null;
  phone: string | null;
  website_url: string | null;
  menu_url: string | null;
  instagram_handle: string | null;
  cover_image_url: string | null;
  must_order_dishes: string[];
  editorial_tag: EditorialTag | null;
  kai_score: number | null;
  kai_verdict: string | null;
  kai_reviewed_at: string | null;
  community_score: number | null;
  review_count: number;
  is_featured: boolean;
  is_sponsored: boolean;
  status: "draft" | "published" | "archived";
  submitted_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface YoutubeVideoRow {
  id: string;
  youtube_video_id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_type: "long_form" | "short";
  duration_seconds: number | null;
  published_at: string | null;
  is_featured: boolean;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  home_city_id: string | null;
  role: "user" | "verified_bigbacker" | "moderator" | "admin";
  review_count: number;
  submission_count: number;
  helpful_votes_received: number;
  created_at: string;
  updated_at: string;
}

export function priceTierToSymbol(tier: number): PriceTier {
  switch (tier) {
    case 1:
      return "$";
    case 3:
      return "$$$";
    case 4:
      return "$$$$";
    default:
      return "$$";
  }
}
