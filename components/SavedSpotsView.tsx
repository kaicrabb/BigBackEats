"use client";

import Link from "next/link";
import { useMemo } from "react";
import type { Restaurant } from "@/data/restaurants";
import { useSavedRestaurants } from "@/hooks/useSavedRestaurants";
import { RestaurantCard } from "./RestaurantCard";

interface SavedSpotsViewProps {
  allRestaurants: readonly Restaurant[];
}

export function SavedSpotsView({ allRestaurants }: SavedSpotsViewProps) {
  const { savedIds, toggleSaved } = useSavedRestaurants();

  const savedRestaurants = useMemo(() => {
    const idSet = new Set(savedIds);
    return allRestaurants.filter((r) => idSet.has(r.id));
  }, [allRestaurants, savedIds]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-widest text-[#FFC629]">
            YOUR SHORTLIST
          </p>
          <h1 className="mt-2 text-4xl font-black text-white md:text-6xl">
            SAVED SPOTS ({savedRestaurants.length})
          </h1>
          <p className="mt-3 max-w-xl text-[#A1A1AA]">
            Keep track of every Omaha spot you want to hit next. Sign in to sync
            your saved spots across devices.
          </p>
        </div>

        <Link
          href="/discover"
          className="rounded-lg bg-[#FFC629] px-6 py-3.5 text-xs font-black text-black transition hover:bg-white"
        >
          DISCOVER MORE FOOD →
        </Link>
      </div>

      {savedRestaurants.length > 0 ? (
        <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
          {savedRestaurants.map((restaurant) => (
            <RestaurantCard
              key={restaurant.id}
              restaurant={restaurant}
              isSaved={true}
              onToggleSaved={toggleSaved}
            />
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-2xl border border-white/10 bg-[#222222] p-12 text-center">
          <h2 className="text-2xl font-black text-white">
            NO SAVED SPOTS YET
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-[#A1A1AA]">
            Tap the heart icon on any restaurant card to build your personal
            Omaha eating list.
          </p>
          <Link
            href="/discover"
            className="mt-6 inline-block rounded-lg bg-[#FFC629] px-7 py-3.5 text-xs font-black text-black transition hover:bg-white"
          >
            EXPLORE OMAHA SPOTS →
          </Link>
        </div>
      )}
    </section>
  );
}
