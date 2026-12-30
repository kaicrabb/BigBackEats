import { cacheLife } from "next/cache";
import {
  SAMPLE_RESTAURANTS,
  type EditorialTag,
  type Restaurant,
  type RestaurantCategory,
} from "@/data/restaurants";
import { OMAHA_CENTER, parsePostgisPoint } from "@/lib/geo";
import { createSupabasePublicClient } from "./server";
import { priceTierToSymbol, type CityRow } from "./types";

const DEFAULT_FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=900";

const KNOWN_CATEGORIES = new Set<Exclude<RestaurantCategory, "All">>([
  "Burgers",
  "BBQ",
  "Wings",
  "Tacos",
  "Pizza",
  "Seafood",
  "Chicken",
  "Soul Food",
  "Desserts",
  "Food Trucks",
  "Late Night",
  "Local Eats",
]);

const RESTAURANT_SELECT = `
  id,
  slug,
  name,
  description,
  cuisine,
  price_tier,
  address_line1,
  neighborhood,
  location,
  phone,
  website_url,
  menu_url,
  instagram_handle,
  cover_image_url,
  must_order_dishes,
  editorial_tag,
  kai_score,
  kai_verdict,
  community_score,
  review_count,
  cities!inner (
    slug,
    name,
    state_code
  ),
  restaurant_categories (
    categories (
      name,
      slug
    )
  )
`;

interface RestaurantQueryRow {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  cuisine: string | null;
  price_tier: number;
  address_line1: string | null;
  neighborhood: string | null;
  location?: unknown;
  phone: string | null;
  website_url: string | null;
  menu_url: string | null;
  instagram_handle: string | null;
  cover_image_url: string | null;
  must_order_dishes: string[] | null;
  editorial_tag: EditorialTag | null;
  kai_score: number | null;
  kai_verdict: string | null;
  community_score: number | null;
  review_count: number;
  cities:
    | {
        slug: string;
        name: string;
        state_code: string;
      }
    | Array<{
        slug: string;
        name: string;
        state_code: string;
      }>
    | null;
  restaurant_categories: Array<{
    categories:
      | {
          name: string;
          slug: string;
        }
      | Array<{
          name: string;
          slug: string;
        }>
      | null;
  }> | null;
}

function normalizeCategory(
  name: string | undefined
): Exclude<RestaurantCategory, "All"> {
  if (name && KNOWN_CATEGORIES.has(name as Exclude<RestaurantCategory, "All">)) {
    return name as Exclude<RestaurantCategory, "All">;
  }
  return "Local Eats";
}

function mapRestaurantRow(row: RestaurantQueryRow): Restaurant {
  const city = Array.isArray(row.cities) ? row.cities[0] : row.cities;
  const firstCategoryJoin = row.restaurant_categories?.[0]?.categories;
  const firstCategory = Array.isArray(firstCategoryJoin)
    ? firstCategoryJoin[0]
    : firstCategoryJoin;

  const cityLabel = city ? `${city.name}, ${city.state_code}` : "Omaha, NE";
  const addressParts = [row.address_line1, row.neighborhood, cityLabel].filter(
    Boolean
  );
  const coords = parsePostgisPoint(row.location);
  const kaiScore = row.kai_score !== null ? Number(row.kai_score) : null;
  const communityScore =
    row.community_score !== null ? Number(row.community_score) : null;

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: normalizeCategory(firstCategory?.name),
    cuisine: row.cuisine ?? "Local Eats",
    score: kaiScore ?? communityScore,
    kaiScore,
    communityScore,
    reviewCount: row.review_count ?? 0,
    price: priceTierToSymbol(row.price_tier),
    location: row.neighborhood
      ? `${row.neighborhood} · ${cityLabel}`
      : cityLabel,
    neighborhood: row.neighborhood,
    citySlug: city?.slug ?? "omaha",
    address: addressParts.join(", "),
    description:
      row.description ?? "Discover one of Omaha's local food spots.",
    image: row.cover_image_url ?? DEFAULT_FALLBACK_IMAGE,
    tag: row.editorial_tag,
    kaiVerdict: row.kai_verdict,
    mustOrderDishes: row.must_order_dishes ?? [],
    phone: row.phone,
    websiteUrl: row.website_url,
    menuUrl: row.menu_url,
    instagramHandle: row.instagram_handle,
    lat: coords?.lat ?? null,
    lng: coords?.lng ?? null,
  };
}

export interface RestaurantsQueryResult {
  restaurants: readonly Restaurant[];
  source: "supabase" | "fallback";
}

/**
 * Loads a curated slice of top/featured restaurants for the homepage so `/`
 * stays fast even when a city has 1,500+ imported restaurants.
 */
export async function getFeaturedRestaurantsByCity(
  citySlug = "omaha",
  limit = 12
): Promise<RestaurantsQueryResult> {
  "use cache";
  cacheLife("minutes");

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { restaurants: SAMPLE_RESTAURANTS.slice(0, limit), source: "fallback" };
  }

  try {
    const { data, error } = await supabase
      .from("restaurants")
      .select(RESTAURANT_SELECT)
      .eq("status", "published")
      .eq("cities.slug", citySlug)
      .order("kai_score", { ascending: false, nullsFirst: false })
      .order("community_score", { ascending: false, nullsFirst: false })
      .order("is_featured", { ascending: false })
      .order("name", { ascending: true })
      .limit(limit);

    if (error || !data || data.length === 0) {
      return { restaurants: SAMPLE_RESTAURANTS.slice(0, limit), source: "fallback" };
    }

    const mapped = (data as unknown as RestaurantQueryRow[]).map(
      mapRestaurantRow
    );
    return { restaurants: mapped, source: "supabase" };
  } catch {
    return { restaurants: SAMPLE_RESTAURANTS.slice(0, limit), source: "fallback" };
  }
}

/**
 * Loads published restaurants for a city (defaulting to Omaha, NE),
 * paginating past PostgREST's 1,000-row cap for full city directories.
 */
export async function getPublishedRestaurantsByCity(
  citySlug = "omaha",
  maxRows = 2500
): Promise<RestaurantsQueryResult> {
  "use cache";
  cacheLife("minutes");

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return { restaurants: SAMPLE_RESTAURANTS, source: "fallback" };
  }

  try {
    const pageSize = 1000;
    const allRows: RestaurantQueryRow[] = [];

    for (let from = 0; from < maxRows; from += pageSize) {
      const to = Math.min(from + pageSize - 1, maxRows - 1);
      const { data, error } = await supabase
        .from("restaurants")
        .select(RESTAURANT_SELECT)
        .eq("status", "published")
        .eq("cities.slug", citySlug)
        .order("kai_score", { ascending: false, nullsFirst: false })
        .order("community_score", { ascending: false, nullsFirst: false })
        .order("name", { ascending: true })
        .range(from, to);

      if (error) {
        if (process.env.NODE_ENV !== "production") {
          console.warn(
            "[Supabase] Falling back to sample restaurants:",
            error.message
          );
        }
        return { restaurants: SAMPLE_RESTAURANTS, source: "fallback" };
      }

      if (!data || data.length === 0) {
        break;
      }

      allRows.push(...(data as unknown as RestaurantQueryRow[]));
      if (data.length < pageSize) {
        break;
      }
    }

    if (allRows.length === 0) {
      return { restaurants: SAMPLE_RESTAURANTS, source: "fallback" };
    }

    return {
      restaurants: allRows.map(mapRestaurantRow),
      source: "supabase",
    };
  } catch {
    return { restaurants: SAMPLE_RESTAURANTS, source: "fallback" };
  }
}

/**
 * Loads a single published restaurant by its URL slug.
 */
export async function getRestaurantBySlug(
  slug: string
): Promise<Restaurant | null> {
  "use cache";
  cacheLife("minutes");

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SAMPLE_RESTAURANTS.find((item) => item.slug === slug) ?? null;
  }

  try {
    const { data, error } = await supabase
      .from("restaurants")
      .select(RESTAURANT_SELECT)
      .eq("status", "published")
      .eq("slug", slug)
      .maybeSingle();

    if (error) {
      if (process.env.NODE_ENV !== "production") {
        console.warn("[Supabase] Error fetching restaurant slug:", error.message);
      }
      return SAMPLE_RESTAURANTS.find((item) => item.slug === slug) ?? null;
    }

    if (!data) {
      return null;
    }

    return mapRestaurantRow(data as unknown as RestaurantQueryRow);
  } catch {
    return SAMPLE_RESTAURANTS.find((item) => item.slug === slug) ?? null;
  }
}

/**
 * Returns top published slugs for static generation (capped at 50 so builds
 * stay fast even with 2,000+ spots; remaining slugs render dynamically & cache).
 */
export async function getAllPublishedRestaurantSlugs(
  limit = 50
): Promise<string[]> {
  "use cache";
  cacheLife("hours");

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return SAMPLE_RESTAURANTS.map((item) => item.slug);
  }

  try {
    const { data, error } = await supabase
      .from("restaurants")
      .select("slug")
      .eq("status", "published")
      .order("kai_score", { ascending: false, nullsFirst: false })
      .order("review_count", { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) {
      return SAMPLE_RESTAURANTS.map((item) => item.slug);
    }

    return data.map((row) => row.slug as string);
  } catch {
    return SAMPLE_RESTAURANTS.map((item) => item.slug);
  }
}

const FALLBACK_OMAHA_CITY: CityRow = {
  id: "omaha-default",
  slug: "omaha",
  name: "Omaha",
  state_code: "NE",
  country_code: "US",
  default_zoom: 12,
  hero_image_url: null,
  is_active: true,
  launch_order: 1,
  created_at: "",
  centerLat: OMAHA_CENTER.lat,
  centerLng: OMAHA_CENTER.lng,
};

export async function getActiveCities(): Promise<CityRow[]> {
  "use cache";
  cacheLife("hours");

  const supabase = createSupabasePublicClient();
  if (!supabase) {
    return [FALLBACK_OMAHA_CITY];
  }

  const { data, error } = await supabase
    .from("cities")
    .select(
      "id, slug, name, state_code, country_code, center_location, default_zoom, hero_image_url, is_active, launch_order, created_at"
    )
    .eq("is_active", true)
    .order("launch_order", { ascending: true });

  if (error || !data || data.length === 0) {
    return [FALLBACK_OMAHA_CITY];
  }

  return data.map((row) => {
    const coords = parsePostgisPoint(row.center_location);
    return {
      id: row.id as string,
      slug: row.slug as string,
      name: row.name as string,
      state_code: row.state_code as string,
      country_code: row.country_code as string,
      default_zoom: (row.default_zoom as number) ?? 12,
      hero_image_url: (row.hero_image_url as string | null) ?? null,
      is_active: Boolean(row.is_active),
      launch_order: (row.launch_order as number) ?? 100,
      created_at: row.created_at as string,
      centerLat: coords?.lat ?? OMAHA_CENTER.lat,
      centerLng: coords?.lng ?? OMAHA_CENTER.lng,
    };
  });
}

export async function getCityBySlug(slug: string): Promise<CityRow | null> {
  "use cache";
  cacheLife("hours");

  const cities = await getActiveCities();
  return cities.find((c) => c.slug === slug) ?? null;
}
