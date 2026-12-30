"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useCallback, useMemo, useState } from "react";
import {
  RESTAURANT_CATEGORIES,
  type PriceTier,
  type Restaurant,
  type RestaurantCategory,
} from "@/data/restaurants";
import { useSavedRestaurants } from "@/hooks/useSavedRestaurants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { DiscoverMap } from "./DiscoverMap";
import { RestaurantCard } from "./RestaurantCard";

type SortOption =
  | "score_desc"
  | "distance_asc"
  | "reviews_desc"
  | "name_asc"
  | "price_asc";

const PRICE_OPTIONS: readonly ("All" | PriceTier)[] = [
  "All",
  "$",
  "$$",
  "$$$",
];

const RADIUS_OPTIONS = [
  { miles: 5, meters: 8046.72, label: "Within 5 mi" },
  { miles: 10, meters: 16093.44, label: "Within 10 mi" },
  { miles: 25, meters: 40233.6, label: "Within 25 mi" },
];

const PRICE_RANK: Record<PriceTier, number> = {
  $: 1,
  $$: 2,
  $$$: 3,
  $$$$: 4,
};

const PAGE_SIZE = 24;

interface NearbyRpcRow {
  id: string;
  distance_miles: number;
}

interface DiscoverDirectoryProps {
  restaurants: readonly Restaurant[];
  cityLabel: string;
  citySlug?: string;
  centerLat?: number;
  centerLng?: number;
  defaultZoom?: number;
}

export function DiscoverDirectory({
  restaurants,
  cityLabel,
  citySlug = "omaha",
  centerLat,
  centerLng,
  defaultZoom,
}: DiscoverDirectoryProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { savedIds: saved, toggleSaved } = useSavedRestaurants();

  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [userCoords, setUserCoords] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [radiusMeters, setRadiusMeters] = useState<number>(16093.44);
  const [distanceMap, setDistanceMap] = useState<Record<string, number> | null>(
    null
  );

  const query = searchParams.get("q") ?? "";
  const rawCategory = searchParams.get("category") ?? "All";
  const category: RestaurantCategory = RESTAURANT_CATEGORIES.includes(
    rawCategory as RestaurantCategory
  )
    ? (rawCategory as RestaurantCategory)
    : "All";
  const neighborhood = searchParams.get("neighborhood") ?? "All";
  const price = (searchParams.get("price") ?? "All") as "All" | PriceTier;
  const minScore = Number(searchParams.get("minScore") ?? "0") || 0;
  const kaiOnly = searchParams.get("kaiOnly") === "1";
  const sort = (searchParams.get("sort") ?? "score_desc") as SortOption;

  const neighborhoods = useMemo(() => {
    const unique = new Set<string>();
    for (const r of restaurants) {
      if (r.neighborhood) {
        unique.add(r.neighborhood);
      }
    }
    return ["All", ...Array.from(unique).sort((a, b) => a.localeCompare(b))];
  }, [restaurants]);

  const updateParam = useCallback(
    (key: string, value: string) => {
      setVisibleCount(PAGE_SIZE);
      const next = new URLSearchParams(searchParams.toString());
      if (!value || value === "All" || value === "0" || value === "score_desc") {
        next.delete(key);
      } else {
        next.set(key, value);
      }
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  const runNearbyQuery = useCallback(
    async (lat: number, lng: number, radius: number) => {
      if (!isSupabaseConfigured()) {
        setLocationError("Supabase must be configured for Near Me search.");
        return;
      }

      setLocating(true);
      setLocationError(null);
      try {
        const supabase = createSupabaseBrowserClient();
        const { data, error } = await supabase.rpc("search_restaurants_nearby", {
          p_lat: lat,
          p_lng: lng,
          p_radius_meters: radius,
          p_city_slug: citySlug,
          p_limit: 100,
        });

        if (error) throw error;

        const map: Record<string, number> = {};
        for (const row of (data ?? []) as NearbyRpcRow[]) {
          map[row.id] = Number(row.distance_miles);
        }
        setDistanceMap(map);
        updateParam("sort", "distance_asc");
      } catch (err) {
        setLocationError(
          err instanceof Error
            ? err.message
            : "Could not load nearby restaurants."
        );
      } finally {
        setLocating(false);
      }
    },
    [citySlug, updateParam]
  );

  const handleNearMe = useCallback(() => {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setLocationError("Geolocation is not supported by your browser.");
      return;
    }

    setLocating(true);
    setLocationError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const coords = {
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        };
        setUserCoords(coords);
        void runNearbyQuery(coords.lat, coords.lng, radiusMeters);
      },
      (geoError) => {
        setLocating(false);
        if (geoError.code === geoError.PERMISSION_DENIED) {
          setLocationError(
            "Location access was denied. Enable location permissions in your browser to use Near Me."
          );
        } else {
          setLocationError("Unable to detect your location right now.");
        }
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }, [radiusMeters, runNearbyQuery]);

  const clearNearMe = useCallback(() => {
    setUserCoords(null);
    setDistanceMap(null);
    setLocationError(null);
    if (sort === "distance_asc") {
      updateParam("sort", "score_desc");
    }
  }, [sort, updateParam]);

  const resetAllFilters = useCallback(() => {
    setVisibleCount(PAGE_SIZE);
    setUserCoords(null);
    setDistanceMap(null);
    setLocationError(null);
    router.replace(pathname, { scroll: false });
  }, [pathname, router]);

  const filteredAndSorted = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();

    const filtered = restaurants.filter((restaurant) => {
      if (distanceMap !== null && distanceMap[restaurant.id] === undefined) {
        return false;
      }

      if (kaiOnly && restaurant.kaiScore === null) {
        return false;
      }

      const matchesQuery =
        normalizedQuery.length === 0 ||
        [
          restaurant.name,
          restaurant.category,
          restaurant.cuisine,
          restaurant.location,
          restaurant.neighborhood ?? "",
          ...(restaurant.mustOrderDishes ?? []),
        ]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery);

      const matchesCategory =
        category === "All" || restaurant.category === category;

      const matchesNeighborhood =
        neighborhood === "All" || restaurant.neighborhood === neighborhood;

      const matchesPrice = price === "All" || restaurant.price === price;

      const matchesMinScore =
        minScore === 0 ||
        (restaurant.score !== null && restaurant.score >= minScore);

      return (
        matchesQuery &&
        matchesCategory &&
        matchesNeighborhood &&
        matchesPrice &&
        matchesMinScore
      );
    });

    const scoreVal = (r: Restaurant) => r.score ?? -1;

    return [...filtered].sort((a, b) => {
      switch (sort) {
        case "distance_asc": {
          const da = distanceMap?.[a.id] ?? Number.POSITIVE_INFINITY;
          const db = distanceMap?.[b.id] ?? Number.POSITIVE_INFINITY;
          return da - db || scoreVal(b) - scoreVal(a);
        }
        case "reviews_desc":
          return (
            (b.reviewCount ?? 0) - (a.reviewCount ?? 0) ||
            scoreVal(b) - scoreVal(a)
          );
        case "name_asc":
          return a.name.localeCompare(b.name);
        case "price_asc":
          return (
            PRICE_RANK[a.price] - PRICE_RANK[b.price] ||
            scoreVal(b) - scoreVal(a)
          );
        case "score_desc":
        default:
          return scoreVal(b) - scoreVal(a) || a.name.localeCompare(b.name);
      }
    });
  }, [
    restaurants,
    distanceMap,
    kaiOnly,
    query,
    category,
    neighborhood,
    price,
    minScore,
    sort,
  ]);

  const visibleRestaurants = useMemo(
    () => filteredAndSorted.slice(0, visibleCount),
    [filteredAndSorted, visibleCount]
  );

  const hasMore = visibleCount < filteredAndSorted.length;

  const hasActiveFilters =
    distanceMap !== null ||
    kaiOnly ||
    query.trim().length > 0 ||
    category !== "All" ||
    neighborhood !== "All" ||
    price !== "All" ||
    minScore > 0 ||
    sort !== "score_desc";

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-widest text-[#FFC629]">
            {cityLabel.toUpperCase()} DIRECTORY
          </p>
          <h1 className="mt-2 text-4xl font-black text-white md:text-6xl">
            DISCOVER FOOD SPOTS.
          </h1>
          <p className="mt-3 max-w-2xl text-[#A1A1AA]">
            Filter by neighborhood, cuisine, price tier, distance, or BigBack
            Score to find your next bite in {cityLabel}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {distanceMap ? (
            <>
              <select
                aria-label="Distance radius"
                value={String(radiusMeters)}
                onChange={(event) => {
                  const nextRadius = Number(event.target.value);
                  setRadiusMeters(nextRadius);
                  if (userCoords) {
                    void runNearbyQuery(
                      userCoords.lat,
                      userCoords.lng,
                      nextRadius
                    );
                  }
                }}
                className="rounded-lg border border-[#FFC629] bg-[#222222] px-3.5 py-2.5 text-xs font-black text-[#FFC629] outline-none"
              >
                {RADIUS_OPTIONS.map((opt) => (
                  <option key={opt.miles} value={String(opt.meters)}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={clearNearMe}
                className="rounded-lg border border-white/20 px-4 py-2.5 text-xs font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
              >
                CLEAR NEAR ME ✕
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={handleNearMe}
              disabled={locating}
              className="rounded-lg bg-[#FFC629] px-5 py-2.5 text-xs font-black text-black transition hover:bg-white disabled:opacity-60"
            >
              {locating ? "LOCATING..." : "◎ NEAR ME"}
            </button>
          )}

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAllFilters}
              className="rounded-lg border border-[#FFC629]/50 px-4 py-2.5 text-xs font-black text-[#FFC629] transition hover:bg-[#FFC629] hover:text-black"
            >
              RESET ALL
            </button>
          )}
        </div>
      </div>

      {locationError && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {locationError}
        </div>
      )}

      {/* Filter Controls Card */}
      <div className="mt-8 space-y-5 rounded-2xl border border-white/10 bg-[#222222] p-5 md:p-6">
        {/* Search Input */}
        <input
          type="search"
          value={query}
          onChange={(event) => updateParam("q", event.target.value)}
          aria-label="Search restaurants, dishes, cuisine, or neighborhood"
          placeholder="Search spots, dishes (e.g. brisket, birria), or neighborhoods..."
          className="w-full rounded-lg border border-white/10 bg-[#111111] px-5 py-4 text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
        />

        {/* Category Pills + Kai Reviewed Toggle */}
        <div
          className="flex flex-wrap items-center gap-2.5"
          role="group"
          aria-label="Filter by food category"
        >
          <button
            type="button"
            onClick={() => updateParam("kaiOnly", kaiOnly ? "0" : "1")}
            aria-pressed={kaiOnly}
            className={`rounded-full border px-4 py-2.5 text-xs font-black transition ${
              kaiOnly
                ? "border-[#FFC629] bg-[#FFC629] text-black"
                : "border-[#FFC629]/50 bg-[#111111] text-[#FFC629] hover:bg-[#FFC629] hover:text-black"
            }`}
          >
            ★ KAI REVIEWED ONLY
          </button>

          {RESTAURANT_CATEGORIES.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => updateParam("category", item)}
              aria-pressed={category === item}
              className={`rounded-full border px-4 py-2.5 text-xs font-bold transition ${
                category === item
                  ? "border-[#FFC629] bg-[#FFC629] text-black"
                  : "border-white/20 text-white hover:border-[#FFC629] hover:text-[#FFC629]"
              }`}
            >
              {item.toUpperCase()}
            </button>
          ))}
        </div>

        {/* Faceted Dropdowns */}
        <div className="grid gap-4 pt-1 sm:grid-cols-2 lg:grid-cols-4">
          {/* Neighborhood */}
          <label className="flex flex-col gap-1.5 text-xs font-black tracking-wider text-[#A1A1AA]">
            NEIGHBORHOOD
            <select
              value={neighborhood}
              onChange={(event) => updateParam("neighborhood", event.target.value)}
              className="rounded-lg border border-white/10 bg-[#111111] px-3.5 py-3 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
            >
              {neighborhoods.map((hood) => (
                <option key={hood} value={hood}>
                  {hood === "All" ? "All Neighborhoods" : hood}
                </option>
              ))}
            </select>
          </label>

          {/* Price Tier */}
          <label className="flex flex-col gap-1.5 text-xs font-black tracking-wider text-[#A1A1AA]">
            PRICE TIER
            <select
              value={price}
              onChange={(event) => updateParam("price", event.target.value)}
              className="rounded-lg border border-white/10 bg-[#111111] px-3.5 py-3 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
            >
              {PRICE_OPTIONS.map((tier) => (
                <option key={tier} value={tier}>
                  {tier === "All" ? "Any Price" : tier}
                </option>
              ))}
            </select>
          </label>

          {/* Minimum BigBack Score */}
          <label className="flex flex-col gap-1.5 text-xs font-black tracking-wider text-[#A1A1AA]">
            MIN BIGBACK SCORE
            <select
              value={String(minScore)}
              onChange={(event) => updateParam("minScore", event.target.value)}
              className="rounded-lg border border-white/10 bg-[#111111] px-3.5 py-3 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
            >
              <option value="0">Any Score</option>
              <option value="8.5">8.5+ BigBack Approved</option>
              <option value="9">9.0+ Certified Fire</option>
              <option value="9.5">9.5+ Hall of Fame</option>
            </select>
          </label>

          {/* Sort */}
          <label className="flex flex-col gap-1.5 text-xs font-black tracking-wider text-[#A1A1AA]">
            SORT BY
            <select
              value={sort}
              onChange={(event) => updateParam("sort", event.target.value)}
              className="rounded-lg border border-white/10 bg-[#111111] px-3.5 py-3 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
            >
              <option value="score_desc">Highest BigBack Score</option>
              {distanceMap && <option value="distance_asc">Closest to Me</option>}
              <option value="reviews_desc">Most Reviewed</option>
              <option value="name_asc">Name (A–Z)</option>
              <option value="price_asc">Price (Low to High)</option>
            </select>
          </label>
        </div>
      </div>

      {/* Results Header + Grid/Map Toggle */}
      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-2xl font-black text-white">
            {category === "All" ? "ALL FOOD SPOTS" : category.toUpperCase()}
            {neighborhood !== "All" ? ` IN ${neighborhood.toUpperCase()}` : ""}
            {distanceMap ? " NEAR YOU" : ""}
          </h2>
          <span className="text-sm text-[#A1A1AA]">
            ({filteredAndSorted.length}{" "}
            {filteredAndSorted.length === 1 ? "spot" : "spots"})
          </span>
        </div>

        <div
          className="inline-flex rounded-lg border border-white/15 bg-[#222222] p-1"
          role="group"
          aria-label="Toggle grid or map view"
        >
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            aria-pressed={viewMode === "grid"}
            className={`rounded-md px-4 py-2 text-xs font-black transition ${
              viewMode === "grid"
                ? "bg-[#FFC629] text-black"
                : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            GRID VIEW
          </button>
          <button
            type="button"
            onClick={() => setViewMode("map")}
            aria-pressed={viewMode === "map"}
            className={`rounded-md px-4 py-2 text-xs font-black transition ${
              viewMode === "map"
                ? "bg-[#FFC629] text-black"
                : "text-[#A1A1AA] hover:text-white"
            }`}
          >
            MAP VIEW
          </button>
        </div>
      </div>

      {/* Results Grid or Interactive Map */}
      {filteredAndSorted.length > 0 ? (
        viewMode === "map" ? (
          <DiscoverMap
            restaurants={filteredAndSorted}
            centerLat={centerLat}
            centerLng={centerLng}
            defaultZoom={defaultZoom}
            distanceMap={distanceMap}
          />
        ) : (
          <>
            <div className="mt-7 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {visibleRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  isSaved={saved.includes(restaurant.id)}
                  distanceMiles={distanceMap?.[restaurant.id]}
                  onToggleSaved={toggleSaved}
                />
              ))}
            </div>

            {hasMore && (
              <div className="mt-10 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="rounded-lg bg-[#FFC629] px-8 py-4 text-xs font-black tracking-wide text-black transition hover:bg-white"
                >
                  LOAD MORE SPOTS ({filteredAndSorted.length - visibleCount}{" "}
                  REMAINING)
                </button>
              </div>
            )}
          </>
        )
      ) : (
        <div className="mt-7 rounded-xl border border-white/10 bg-[#222222] p-12 text-center">
          <h3 className="text-2xl font-black text-white">NO SPOTS MATCH</h3>
          <p className="mt-3 text-[#A1A1AA]">
            Try expanding your distance radius, loosening filters, or searching
            another dish or neighborhood.
          </p>
          <button
            type="button"
            onClick={resetAllFilters}
            className="mt-6 rounded-lg bg-[#FFC629] px-6 py-3 font-black text-black transition hover:bg-white"
          >
            RESET ALL FILTERS
          </button>
        </div>
      )}
    </section>
  );
}
