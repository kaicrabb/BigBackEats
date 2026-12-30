"use client";

import Link from "next/link";
import { useCallback, useMemo, useState } from "react";
import {
  RESTAURANT_CATEGORIES,
  type Restaurant,
  type RestaurantCategory,
} from "@/data/restaurants";
import { useSavedRestaurants } from "@/hooks/useSavedRestaurants";
import { RestaurantCard } from "./RestaurantCard";
import { RestaurantDetailModal } from "./RestaurantDetailModal";

interface DiscoverySectionProps {
  restaurants: readonly Restaurant[];
}

export function DiscoverySection({ restaurants }: DiscoverySectionProps) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<RestaurantCategory>("All");
  const { savedIds: saved, toggleSaved } = useSavedRestaurants();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filteredRestaurants = useMemo(() => {
    const query = search.trim().toLowerCase();

    return restaurants.filter((restaurant) => {
      const matchesSearch =
        query.length === 0 ||
        [
          restaurant.name,
          restaurant.category,
          restaurant.cuisine,
          restaurant.location,
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesCategory =
        category === "All" || restaurant.category === category;

      return matchesSearch && matchesCategory;
    });
  }, [restaurants, search, category]);

  const selectedRestaurant = useMemo(
    () => restaurants.find((restaurant) => restaurant.id === selectedId) ?? null,
    [restaurants, selectedId]
  );

  const closeModal = useCallback(() => {
    setSelectedId(null);
  }, []);

  return (
    <section id="discover" className="px-6 py-20 md:px-12">
      <p className="text-sm font-black tracking-widest text-[#FFC629]">
        LET&apos;S GET EATING
      </p>

      <h2 className="mt-3 text-4xl font-black text-white md:text-5xl">
        FIND YOUR NEXT BITE.
      </h2>

      <p className="mt-3 text-[#A1A1AA]">
        Search restaurants and discover something delicious.
      </p>

      <div className="mt-8 flex flex-col gap-3 rounded-xl bg-[#222222] p-4 md:flex-row">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search restaurants, food, or cuisine"
          placeholder="Search restaurants, food, or cuisine..."
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#111111] px-5 py-4 text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
        />

        <button
          type="button"
          onClick={() => {
            document.getElementById("restaurant-results")?.scrollIntoView({
              behavior: "smooth",
            });
          }}
          className="rounded-lg bg-[#FFC629] px-8 py-4 font-black text-black transition hover:bg-white"
        >
          SEARCH FOOD
        </button>
      </div>

      <div
        className="mt-6 flex flex-wrap gap-3"
        role="group"
        aria-label="Filter by food category"
      >
        {RESTAURANT_CATEGORIES.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`rounded-full border px-5 py-3 text-xs font-bold transition ${
              category === item
                ? "border-[#FFC629] bg-[#FFC629] text-black"
                : "border-white/20 text-white hover:border-[#FFC629] hover:text-[#FFC629]"
            }`}
          >
            {item.toUpperCase()}
          </button>
        ))}
      </div>

      <div id="restaurant-results" className="mt-12 scroll-mt-28">
        <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-2xl font-black text-white">
            {category === "All" ? "ALL FOOD SPOTS" : category.toUpperCase()}
          </h3>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[#A1A1AA]">
              {filteredRestaurants.length}{" "}
              {filteredRestaurants.length === 1 ? "restaurant" : "restaurants"}{" "}
              found
            </span>
            <Link
              href="/discover"
              className="text-xs font-black tracking-wider text-[#FFC629] transition hover:text-white"
            >
              FULL DIRECTORY →
            </Link>
          </div>
        </div>

        {filteredRestaurants.length > 0 ? (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                isSaved={saved.includes(restaurant.id)}
                onToggleSaved={toggleSaved}
                onSelect={setSelectedId}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-white/10 bg-[#222222] p-12 text-center">
            <h4 className="text-2xl font-black text-white">NO FOOD FOUND</h4>
            <p className="mt-3 text-[#A1A1AA]">
              Try another search or food category.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
              className="mt-6 rounded-lg bg-[#FFC629] px-6 py-3 font-black text-black transition hover:bg-white"
            >
              RESET SEARCH
            </button>
          </div>
        )}
      </div>

      <RestaurantDetailModal
        restaurant={selectedRestaurant}
        isSaved={
          selectedRestaurant !== null && saved.includes(selectedRestaurant.id)
        }
        onToggleSaved={toggleSaved}
        onClose={closeModal}
      />
    </section>
  );
}
