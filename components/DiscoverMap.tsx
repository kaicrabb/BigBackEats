"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import * as maplibregl from "maplibre-gl";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import type { Restaurant } from "@/data/restaurants";
import { OMAHA_CENTER } from "@/lib/geo";
import { formatBigBackScore } from "@/lib/scoring";

const DARK_MAP_STYLE =
  "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json";
const MAX_MAP_MARKERS = 150;

interface DiscoverMapProps {
  restaurants: readonly Restaurant[];
  centerLat?: number;
  centerLng?: number;
  defaultZoom?: number;
  distanceMap?: Record<string, number> | null;
}

export function DiscoverMap({
  restaurants,
  centerLat = OMAHA_CENTER.lat,
  centerLng = OMAHA_CENTER.lng,
  defaultZoom = 11.5,
  distanceMap = null,
}: DiscoverMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const mappableRestaurants = useMemo(
    () =>
      restaurants.filter(
        (r) =>
          typeof r.lat === "number" &&
          typeof r.lng === "number" &&
          Number.isFinite(r.lat) &&
          Number.isFinite(r.lng)
      ),
    [restaurants]
  );

  const displayedRestaurants = useMemo(
    () => mappableRestaurants.slice(0, MAX_MAP_MARKERS),
    [mappableRestaurants]
  );

  const selectedRestaurant = useMemo(
    () => displayedRestaurants.find((r) => r.id === selectedId) ?? null,
    [displayedRestaurants, selectedId]
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const map = new maplibregl.Map({
      container,
      style: DARK_MAP_STYLE,
      center: [centerLng, centerLat],
      zoom: defaultZoom,
      attributionControl: { compact: true },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "top-right");
    mapRef.current = map;

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
  }, [centerLat, centerLng, defaultZoom]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    if (displayedRestaurants.length === 0) return;

    const bounds = new maplibregl.LngLatBounds();

    for (const restaurant of displayedRestaurants) {
      const lng = restaurant.lng as number;
      const lat = restaurant.lat as number;
      bounds.extend([lng, lat]);

      const el = document.createElement("button");
      el.type = "button";
      const hasScore = restaurant.score !== null;
      el.setAttribute(
        "aria-label",
        hasScore
          ? `${restaurant.name}, BigBack Score ${formatBigBackScore(restaurant.score)} out of 10`
          : `${restaurant.name}, unrated`
      );
      const isSelected = restaurant.id === selectedId;
      el.className = isSelected
        ? "cursor-pointer rounded-full border-2 border-white bg-[#FFC629] px-3 py-1.5 text-xs font-black text-black shadow-xl scale-110 transition"
        : hasScore
          ? "cursor-pointer rounded-full border-2 border-[#FFC629] bg-[#111111] px-2.5 py-1 text-xs font-black text-[#FFC629] shadow-lg transition hover:scale-110 hover:bg-[#FFC629] hover:text-black"
          : "cursor-pointer rounded-full border border-white/40 bg-[#111111]/90 px-2 py-0.5 text-[10px] font-black text-white/80 shadow transition hover:scale-110 hover:border-[#FFC629] hover:text-[#FFC629]";
      el.textContent = hasScore ? formatBigBackScore(restaurant.score) : "•";

      el.addEventListener("click", (event) => {
        event.stopPropagation();
        setSelectedId(restaurant.id);
        map.easeTo({ center: [lng, lat], duration: 400 });
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([lng, lat])
        .addTo(map);
      markersRef.current.push(marker);
    }

    if (displayedRestaurants.length > 1 && !selectedId) {
      map.fitBounds(bounds, { padding: 64, maxZoom: 13.5, duration: 500 });
    }
  }, [displayedRestaurants, selectedId]);

  return (
    <div className="relative mt-7 overflow-hidden rounded-2xl border border-white/10 bg-[#191919]">
      <div
        ref={containerRef}
        className="h-[520px] w-full md:h-[600px]"
        aria-label="Interactive restaurant map"
      />

      {/* Top Left Count Pill */}
      <div className="pointer-events-none absolute left-4 top-4 rounded-full border border-white/15 bg-black/80 px-4 py-2 text-xs font-black tracking-wider text-white backdrop-blur-sm">
        <span className="text-[#FFC629]">{displayedRestaurants.length}</span>
        {mappableRestaurants.length > MAX_MAP_MARKERS
          ? ` OF ${mappableRestaurants.length} MAPPED SPOTS (FILTER TO NARROW)`
          : " MAPPED SPOTS"}
      </div>

      {/* Selected Restaurant Preview Card */}
      {selectedRestaurant && (
        <div className="absolute bottom-4 left-4 right-4 z-10 mx-auto max-w-md overflow-hidden rounded-xl border border-[#FFC629]/50 bg-[#222222]/95 shadow-2xl backdrop-blur-md">
          <div className="flex gap-4 p-4">
            <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-lg">
              <Image
                src={selectedRestaurant.image}
                alt={selectedRestaurant.name}
                fill
                sizes="96px"
                className="object-cover"
              />
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <p className="truncate text-[11px] font-black tracking-widest text-[#FFC629]">
                  {selectedRestaurant.category.toUpperCase()} ·{" "}
                  {selectedRestaurant.price}
                </p>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close preview"
                  className="text-xs font-black text-[#A1A1AA] hover:text-white"
                >
                  ✕
                </button>
              </div>

              <h3 className="mt-1 truncate text-lg font-black text-white">
                {selectedRestaurant.name}
              </h3>

              <p className="truncate text-xs text-[#A1A1AA]">
                {selectedRestaurant.location}
                {distanceMap?.[selectedRestaurant.id] !== undefined
                  ? ` · ${distanceMap[selectedRestaurant.id].toFixed(1)} mi`
                  : ""}
              </p>

              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="text-base font-black tabular-nums text-[#FFC629]">
                  {formatBigBackScore(selectedRestaurant.score)}/10
                </span>

                <Link
                  href={`/restaurants/${selectedRestaurant.slug}`}
                  className="rounded-lg bg-[#FFC629] px-3.5 py-2 text-xs font-black text-black transition hover:bg-white"
                >
                  VIEW PROFILE →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
