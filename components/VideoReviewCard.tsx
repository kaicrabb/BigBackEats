import Link from "next/link";
import type { ReviewVideo } from "@/data/videos";
import { formatBigBackScore } from "@/lib/scoring";
import { getYouTubeWatchUrl } from "@/lib/youtube";
import { LiteYouTubeEmbed } from "./LiteYouTubeEmbed";

interface VideoReviewCardProps {
  video: ReviewVideo;
}

export function VideoReviewCard({ video }: VideoReviewCardProps) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#222222] transition hover:border-[#FFC629]">
      <LiteYouTubeEmbed
        youtubeVideoId={video.youtubeVideoId}
        title={video.title}
        thumbnailUrl={video.thumbnailUrl}
        videoType={video.videoType}
        durationSeconds={video.durationSeconds}
      />

      <div className="flex flex-1 flex-col p-6">
        <h3 className="text-xl font-black leading-snug text-white">
          {video.title}
        </h3>

        <p className="mt-2.5 text-sm leading-relaxed text-[#A1A1AA]">
          {video.description}
        </p>

        {/* Linked Restaurants */}
        {video.restaurants.length > 0 && (
          <div className="mt-5 space-y-2">
            <p className="text-[11px] font-black tracking-widest text-[#FFC629]">
              FEATURED SPOT{video.restaurants.length > 1 ? "S" : ""}
            </p>
            <div className="flex flex-wrap gap-2">
              {video.restaurants.map((spot) => (
                <Link
                  key={spot.slug}
                  href={`/restaurants/${spot.slug}`}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/15 bg-[#111111] px-3 py-2 text-xs font-bold text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
                >
                  <span>{spot.name}</span>
                  {spot.kaiScore !== null && (
                    <span className="font-black tabular-nums text-[#FFC629]">
                      {formatBigBackScore(spot.kaiScore)}/10
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between pt-5 text-xs">
          <a
            href={getYouTubeWatchUrl(video.youtubeVideoId)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-black tracking-wider text-[#A1A1AA] transition hover:text-[#FFC629]"
          >
            WATCH ON YOUTUBE ↗
          </a>
        </div>
      </div>
    </article>
  );
}
