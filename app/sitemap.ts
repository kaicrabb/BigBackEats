import type { MetadataRoute } from "next";
import {
  getActiveCities,
  getAllPublishedRestaurantSlugs,
} from "@/lib/supabase/restaurants";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://kaibigbackeats.com";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [cities, restaurantSlugs] = await Promise.all([
    getActiveCities(),
    getAllPublishedRestaurantSlugs(),
  ]);

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1.0 },
    { url: `${SITE_URL}/discover`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/reviews`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/community`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/submit`, changeFrequency: "monthly", priority: 0.6 },
  ];

  const cityRoutes: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${SITE_URL}/${city.slug}`,
    changeFrequency: "daily",
    priority: 0.9,
  }));

  const restaurantRoutes: MetadataRoute.Sitemap = restaurantSlugs.map(
    (slug) => ({
      url: `${SITE_URL}/restaurants/${slug}`,
      changeFrequency: "weekly",
      priority: 0.8,
    })
  );

  return [...staticRoutes, ...cityRoutes, ...restaurantRoutes];
}
