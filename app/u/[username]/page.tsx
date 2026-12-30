import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getBigBackerBadges, getBigBackerRank } from "@/lib/community";
import { formatBigBackScore } from "@/lib/scoring";
import { getBigBackerProfile } from "@/lib/supabase/community";

interface ProfilePageProps {
  params: Promise<{ username: string }>;
}

export async function generateMetadata({
  params,
}: ProfilePageProps): Promise<Metadata> {
  const { username } = await params;
  const data = await getBigBackerProfile(username);

  if (!data) {
    return { title: "BigBacker Not Found" };
  }

  const name = data.profile.display_name || data.profile.username;
  return {
    title: `${name} (@${data.profile.username})`,
    description: `${name}'s BigBacker profile on KaiBigBackEats — ${data.reviews.length} reviews and ${data.discoveredSpots.length} hidden gems discovered.`,
  };
}

async function ProfileContent({ params }: ProfilePageProps) {
  const { username } = await params;
  const data = await getBigBackerProfile(username);

  if (!data) {
    notFound();
  }

  const { profile, reviews, discoveredSpots } = data;
  const displayName = profile.display_name || profile.username;
  const initial = displayName.charAt(0).toUpperCase();
  const reviewTotal = Math.max(profile.review_count, reviews.length);
  const discoveredTotal = Math.max(
    profile.submission_count,
    discoveredSpots.length
  );

  const rank = getBigBackerRank(reviewTotal, discoveredTotal);
  const badges = getBigBackerBadges({
    role: profile.role,
    reviewCount: reviewTotal,
    submissionCount: discoveredTotal,
  });

  return (
    <section className="mx-auto max-w-6xl px-6 py-12 md:px-12">
      {/* Profile Header Card */}
      <div className="rounded-2xl border border-white/10 bg-[#222222] p-6 md:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border-2 border-[#FFC629] bg-[#111111] text-3xl font-black text-[#FFC629]">
              {initial}
            </div>

            <div>
              <span className="inline-block rounded-full bg-[#FFC629] px-3 py-1 text-[10px] font-black tracking-widest text-black">
                {rank.title}
              </span>
              <h1 className="mt-2 text-3xl font-black text-white md:text-4xl">
                {displayName}
              </h1>
              <p className="text-sm text-[#A1A1AA]">@{profile.username}</p>
            </div>
          </div>

          {/* Stats */}
          <div className="flex gap-4">
            <div className="rounded-xl border border-white/10 bg-[#111111] px-5 py-3 text-center">
              <p className="text-2xl font-black tabular-nums text-[#FFC629]">
                {reviewTotal}
              </p>
              <p className="text-[11px] font-bold tracking-wider text-[#A1A1AA]">
                REVIEWS
              </p>
            </div>
            <div className="rounded-xl border border-white/10 bg-[#111111] px-5 py-3 text-center">
              <p className="text-2xl font-black tabular-nums text-white">
                {discoveredTotal}
              </p>
              <p className="text-[11px] font-bold tracking-wider text-[#A1A1AA]">
                HIDDEN GEMS
              </p>
            </div>
          </div>
        </div>

        {profile.bio && (
          <p className="mt-5 max-w-2xl text-sm text-[#A1A1AA]">{profile.bio}</p>
        )}

        {/* Badges */}
        <div className="mt-6 flex flex-wrap gap-2">
          {badges.map((badge) => (
            <span
              key={badge}
              className="rounded-full border border-[#FFC629]/40 bg-[#111111] px-3.5 py-1.5 text-[11px] font-black tracking-wider text-[#FFC629]"
            >
              {badge}
            </span>
          ))}
        </div>

        {rank.nextMilestone && (
          <p className="mt-4 text-xs text-[#A1A1AA]">
            Next Rank: {rank.nextMilestone}
          </p>
        )}
      </div>

      {/* Reviews & Discovered Spots */}
      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <h2 className="text-2xl font-black text-white">
            BIGBACK SCORE REVIEWS ({reviews.length})
          </h2>

          {reviews.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#222222] p-8 text-sm text-[#A1A1AA]">
              No reviews posted yet.
            </div>
          ) : (
            reviews.map((review) => (
              <article
                key={review.id}
                className="rounded-xl border border-white/10 bg-[#222222] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <Link
                      href={`/restaurants/${review.restaurantSlug}`}
                      className="text-lg font-black text-white transition hover:text-[#FFC629]"
                    >
                      {review.restaurantName}
                    </Link>
                    {review.restaurantNeighborhood && (
                      <p className="text-xs text-[#A1A1AA]">
                        {review.restaurantNeighborhood}
                      </p>
                    )}
                  </div>

                  <span className="rounded-lg bg-[#111111] px-3 py-1.5 text-lg font-black tabular-nums text-[#FFC629]">
                    {formatBigBackScore(review.overallScore)}/10
                  </span>
                </div>

                {review.body && (
                  <p className="mt-3 text-sm leading-relaxed text-white/90">
                    {review.body}
                  </p>
                )}

                {review.mustOrderDish && (
                  <p className="mt-3 text-xs font-bold text-[#FFC629]">
                    MUST ORDER: {review.mustOrderDish}
                  </p>
                )}
              </article>
            ))
          )}
        </div>

        <aside className="space-y-4">
          <h2 className="text-2xl font-black text-white">
            SPOTS DISCOVERED ({discoveredSpots.length})
          </h2>

          {discoveredSpots.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#222222] p-6 text-sm text-[#A1A1AA]">
              No approved hidden gems submitted yet.
            </div>
          ) : (
            discoveredSpots.map((spot) => (
              <Link
                key={spot.id}
                href={`/restaurants/${spot.slug}`}
                className="block rounded-xl border border-white/10 bg-[#222222] p-5 transition hover:border-[#FFC629]"
              >
                <p className="text-base font-black text-white">{spot.name}</p>
                <div className="mt-2 flex items-center justify-between text-xs">
                  <span className="text-[#A1A1AA]">
                    {spot.neighborhood ?? "Omaha, NE"}
                  </span>
                  <span className="font-black tabular-nums text-[#FFC629]">
                    {formatBigBackScore(spot.kaiScore ?? spot.communityScore)}/10
                  </span>
                </div>
              </Link>
            ))
          )}
        </aside>
      </div>
    </section>
  );
}

export default function BigBackerProfilePage({ params }: ProfilePageProps) {
  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />
      <div className="flex-1">
        <Suspense
          fallback={
            <section className="mx-auto max-w-6xl px-6 py-12 md:px-12">
              <div className="h-48 animate-pulse rounded-2xl bg-[#222222]" />
            </section>
          }
        >
          <ProfileContent params={params} />
        </Suspense>
      </div>
      <Footer />
    </main>
  );
}
