"use client";

import Image from "next/image";
import { useState } from "react";
import type { VideoType } from "@/data/videos";
import {
  formatDuration,
  formatTimestamp,
  getYouTubeEmbedUrl,
} from "@/lib/youtube";

interface LiteYouTubeEmbedProps {
  youtubeVideoId: string;
  title: string;
  thumbnailUrl: string;
  videoType?: VideoType;
  durationSeconds?: number | null;
  timestampSeconds?: number;
}

export function LiteYouTubeEmbed({
  youtubeVideoId,
  title,
  thumbnailUrl,
  videoType = "long_form",
  durationSeconds,
  timestampSeconds = 0,
}: LiteYouTubeEmbedProps) {
  const [isPlaying, setIsPlaying] = useState(false);

  const durationLabel = formatDuration(durationSeconds);
  const embedUrl = getYouTubeEmbedUrl(youtubeVideoId, timestampSeconds);

  if (isPlaying) {
    return (
      <div className="relative aspect-video w-full overflow-hidden bg-black">
        <iframe
          src={embedUrl}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() => setIsPlaying(true)}
      aria-label={`Play video: ${title}`}
      className="group relative block aspect-video w-full overflow-hidden bg-black text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FFC629]"
    >
      <Image
        src={thumbnailUrl}
        alt={title}
        fill
        sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
        className="object-cover transition duration-300 group-hover:scale-105 group-hover:opacity-90"
      />

      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/20" />

      {/* Top Left Video Type Badge */}
      <span className="absolute left-3 top-3 rounded-full bg-black/80 px-3 py-1 text-[10px] font-black tracking-widest text-[#FFC629] backdrop-blur-sm">
        {videoType === "short" ? "YOUTUBE SHORT" : "FULL REVIEW"}
      </span>

      {/* Center Play Button */}
      <span
        aria-hidden="true"
        className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#FFC629] text-black shadow-xl transition duration-200 group-hover:scale-110 group-hover:bg-white"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="currentColor"
          className="ml-1"
        >
          <polygon points="5,3 19,12 5,21" />
        </svg>
      </span>

      {/* Bottom Badges: Timestamp & Duration */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        {timestampSeconds > 0 ? (
          <span className="rounded bg-[#FFC629] px-2.5 py-1 text-[11px] font-black text-black">
            STARTS AT {formatTimestamp(timestampSeconds)}
          </span>
        ) : (
          <span />
        )}

        {durationLabel && (
          <span className="rounded bg-black/85 px-2.5 py-1 text-[11px] font-black tabular-nums text-white">
            {durationLabel}
          </span>
        )}
      </div>
    </button>
  );
}
