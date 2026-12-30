"use client";

import { useMemo, useState } from "react";
import type { ReviewVideo, VideoType } from "@/data/videos";
import { VideoReviewCard } from "./VideoReviewCard";

type VideoFilter = "all" | VideoType;

const FILTER_OPTIONS: readonly { value: VideoFilter; label: string }[] = [
  { value: "all", label: "ALL VIDEOS" },
  { value: "long_form", label: "FULL REVIEWS" },
  { value: "short", label: "YOUTUBE SHORTS" },
];

interface ReviewsHubProps {
  videos: readonly ReviewVideo[];
}

export function ReviewsHub({ videos }: ReviewsHubProps) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<VideoFilter>("all");

  const filteredVideos = useMemo(() => {
    const query = search.trim().toLowerCase();

    return videos.filter((video) => {
      const matchesType = filter === "all" || video.videoType === filter;
      const matchesQuery =
        query.length === 0 ||
        [
          video.title,
          video.description,
          ...video.restaurants.map((r) => `${r.name} ${r.neighborhood ?? ""}`),
        ]
          .join(" ")
          .toLowerCase()
          .includes(query);

      return matchesType && matchesQuery;
    });
  }, [videos, search, filter]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <div>
        <p className="text-xs font-black tracking-widest text-[#FFC629]">
          STRAIGHT FROM KAI
        </p>
        <h1 className="mt-2 text-4xl font-black text-white md:text-6xl">
          REAL FOOD. REAL REVIEWS.
        </h1>
        <p className="mt-3 max-w-2xl text-[#A1A1AA]">
          Watch Kai&apos;s unfiltered YouTube food reviews and Shorts, then jump
          straight to the restaurant profile for the full BigBack Score and
          directions.
        </p>
      </div>

      {/* Search & Filter Controls */}
      <div className="mt-8 flex flex-col gap-4 rounded-2xl border border-white/10 bg-[#222222] p-5 md:flex-row md:items-center md:justify-between">
        <input
          type="search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          aria-label="Search Kai's video reviews"
          placeholder="Search reviews by restaurant, dish, or neighborhood..."
          className="min-w-0 flex-1 rounded-lg border border-white/10 bg-[#111111] px-5 py-3.5 text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
        />

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter by video format"
        >
          {FILTER_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => setFilter(option.value)}
              aria-pressed={filter === option.value}
              className={`rounded-full border px-4 py-2.5 text-xs font-bold transition ${
                filter === option.value
                  ? "border-[#FFC629] bg-[#FFC629] text-black"
                  : "border-white/20 text-white hover:border-[#FFC629] hover:text-[#FFC629]"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="mt-10 flex items-center justify-between">
        <h2 className="text-2xl font-black text-white">LATEST REVIEWS</h2>
        <span className="text-sm text-[#A1A1AA]">
          {filteredVideos.length}{" "}
          {filteredVideos.length === 1 ? "video" : "videos"}
        </span>
      </div>

      {filteredVideos.length > 0 ? (
        <div className="mt-7 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {filteredVideos.map((video) => (
            <VideoReviewCard key={video.id} video={video} />
          ))}
        </div>
      ) : (
        <div className="mt-7 rounded-xl border border-white/10 bg-[#222222] p-12 text-center">
          <h3 className="text-2xl font-black text-white">NO REVIEWS FOUND</h3>
          <p className="mt-3 text-[#A1A1AA]">
            Try another search term or switch back to all videos.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setFilter("all");
            }}
            className="mt-6 rounded-lg bg-[#FFC629] px-6 py-3 font-black text-black transition hover:bg-white"
          >
            RESET FILTERS
          </button>
        </div>
      )}
    </section>
  );
}
