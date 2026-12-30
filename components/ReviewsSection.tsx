import Link from "next/link";
import type { ReviewVideo } from "@/data/videos";
import { VideoReviewCard } from "./VideoReviewCard";

interface ReviewsSectionProps {
  videos: readonly ReviewVideo[];
}

export function ReviewsSection({ videos }: ReviewsSectionProps) {
  return (
    <section
      id="reviews"
      className="scroll-mt-20 bg-[#191919] px-6 py-20 md:px-12"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-black tracking-widest text-[#FFC629]">
            STRAIGHT FROM KAI
          </p>
          <h2 className="mt-3 text-4xl font-black text-white md:text-5xl">
            REAL FOOD. REAL REVIEWS.
          </h2>
          <p className="mt-4 max-w-xl text-[#A1A1AA]">
            Watch the latest food adventures and discover restaurants worth
            visiting.
          </p>
        </div>

        <Link
          href="/reviews"
          className="rounded-lg bg-[#FFC629] px-6 py-3.5 text-xs font-black tracking-wide text-black transition hover:bg-white"
        >
          WATCH ALL REVIEWS →
        </Link>
      </div>

      {videos.length > 0 && (
        <div className="mt-10 grid gap-7 md:grid-cols-2 lg:grid-cols-3">
          {videos.map((video) => (
            <VideoReviewCard key={video.id} video={video} />
          ))}
        </div>
      )}
    </section>
  );
}
