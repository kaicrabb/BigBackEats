import type { Metadata } from "next";
import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getBigBackerRank } from "@/lib/community";
import { formatBigBackScore } from "@/lib/scoring";
import { getCommunityHubData } from "@/lib/supabase/community";

export const metadata: Metadata = {
  title: "BigBackers Community Hub",
  description:
    "See the latest BigBack Score reviews, top Omaha food scouts, and hidden gems powered by the BigBackers community.",
};

export default async function CommunityPage() {
  const { leaderboard, recentReviews, totalBigBackers, totalReviews } =
    await getCommunityHubData();

  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />

      {/* Yellow Community Hero Band */}
      <section className="bg-[#FFC629] px-6 py-16 text-black md:px-12">
        <div className="mx-auto max-w-7xl">
          <p className="text-xs font-black tracking-widest">
            OMAHA&apos;S FOOD COMMUNITY
          </p>
          <h1 className="mt-3 text-5xl font-black leading-none md:text-7xl">
            WHAT&apos;S UP, BIGBACKERS?
          </h1>
          <p className="mt-4 max-w-2xl text-lg">
            Real scores, real food pics, and local hidden gems scouted by
            everyday Omaha eaters.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/submit"
              className="rounded-lg bg-black px-7 py-3.5 text-xs font-black tracking-wide text-[#FFC629] transition hover:bg-[#222222]"
            >
              SUBMIT A HIDDEN GEM →
            </Link>
            <Link
              href="/saved"
              className="rounded-lg border-2 border-black px-7 py-3.5 text-xs font-black tracking-wide text-black transition hover:bg-black hover:text-white"
            >
              MY SAVED SPOTS
            </Link>
            <Link
              href="/discover"
              className="rounded-lg border-2 border-black px-7 py-3.5 text-xs font-black tracking-wide text-black transition hover:bg-black hover:text-white"
            >
              EXPLORE OMAHA
            </Link>
          </div>

          <div className="mt-10 flex flex-wrap gap-8 border-t border-black/20 pt-6">
            <div>
              <p className="text-3xl font-black tabular-nums">
                {totalBigBackers}
              </p>
              <p className="text-xs font-black tracking-wider">BIGBACKERS</p>
            </div>
            <div>
              <p className="text-3xl font-black tabular-nums">{totalReviews}</p>
              <p className="text-xs font-black tracking-wider">
                COMMUNITY REVIEWS
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Main Feed + Leaderboard */}
      <section className="mx-auto w-full max-w-7xl flex-1 px-6 py-14 md:px-12">
        <div className="grid gap-10 lg:grid-cols-3">
          {/* Left 2 Columns: Live Review Feed */}
          <div className="space-y-5 lg:col-span-2">
            <div>
              <p className="text-xs font-black tracking-widest text-[#FFC629]">
                FRESH OFF THE PLATE
              </p>
              <h2 className="mt-1 text-3xl font-black text-white">
                RECENT BIGBACKER REVIEWS
              </h2>
            </div>

            {recentReviews.length === 0 ? (
              <div className="rounded-2xl border border-white/10 bg-[#222222] p-10 text-center">
                <h3 className="text-xl font-black text-white">
                  BE THE FIRST TO DROP A SCORE
                </h3>
                <p className="mt-2 text-sm text-[#A1A1AA]">
                  Pick any Omaha spot and leave your weighted BigBack Score to
                  kick off the community feed.
                </p>
                <Link
                  href="/discover"
                  className="mt-6 inline-block rounded-lg bg-[#FFC629] px-6 py-3 text-xs font-black text-black transition hover:bg-white"
                >
                  FIND A SPOT TO RATE →
                </Link>
              </div>
            ) : (
              recentReviews.map((review) => (
                <article
                  key={review.id}
                  className="rounded-xl border border-white/10 bg-[#222222] p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <Link
                        href={`/restaurants/${review.restaurantSlug}`}
                        className="text-xl font-black text-white transition hover:text-[#FFC629]"
                      >
                        {review.restaurantName}
                      </Link>
                      <p className="mt-1 text-xs text-[#A1A1AA]">
                        Rated by{" "}
                        <Link
                          href={`/u/${review.authorUsername}`}
                          className="font-bold text-[#FFC629] hover:underline"
                        >
                          {review.authorDisplayName}
                        </Link>
                        {review.restaurantNeighborhood
                          ? ` · ${review.restaurantNeighborhood}`
                          : ""}
                      </p>
                    </div>

                    <span className="rounded-lg bg-[#111111] px-3.5 py-2 text-xl font-black tabular-nums text-[#FFC629]">
                      {formatBigBackScore(review.overallScore)}/10
                    </span>
                  </div>

                  {review.body && (
                    <p className="mt-4 text-sm leading-relaxed text-white/90">
                      {review.body}
                    </p>
                  )}

                  {review.mustOrderDish && (
                    <p className="mt-3 text-xs font-bold text-[#FFC629]">
                      MUST ORDER: {review.mustOrderDish}
                    </p>
                  )}

                  <div className="mt-4 flex flex-wrap gap-3 border-t border-white/10 pt-3 text-[11px] font-bold text-[#A1A1AA]">
                    <span>FLAVOR {review.flavorScore.toFixed(1)}</span>
                    <span>BIGBACK {review.portionScore.toFixed(1)}</span>
                    <span>VALUE {review.valueScore.toFixed(1)}</span>
                    <span>VIBE {review.vibeScore.toFixed(1)}</span>
                  </div>
                </article>
              ))
            )}
          </div>

          {/* Right Sidebar: Omaha Leaderboard */}
          <aside className="space-y-5">
            <div>
              <p className="text-xs font-black tracking-widest text-[#FFC629]">
                TOP SCOUTS
              </p>
              <h2 className="mt-1 text-3xl font-black text-white">
                LEADERBOARD
              </h2>
            </div>

            <div className="space-y-3">
              {leaderboard.length === 0 ? (
                <div className="rounded-xl border border-white/10 bg-[#222222] p-6 text-sm text-[#A1A1AA]">
                  Sign up at{" "}
                  <Link href="/signup" className="font-bold text-[#FFC629]">
                    /signup
                  </Link>{" "}
                  to claim the #1 spot on the Omaha leaderboard!
                </div>
              ) : (
                leaderboard.map((member, index) => {
                  const name = member.display_name || member.username;
                  const rank = getBigBackerRank(
                    member.review_count,
                    member.submission_count
                  );

                  return (
                    <Link
                      key={member.id}
                      href={`/u/${member.username}`}
                      className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#222222] p-4 transition hover:border-[#FFC629]"
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#111111] text-sm font-black tabular-nums text-[#FFC629]">
                          #{index + 1}
                        </span>
                        <div>
                          <p className="text-sm font-black text-white">
                            {name}
                          </p>
                          <p className="text-[11px] font-bold text-[#A1A1AA]">
                            {rank.title}
                          </p>
                        </div>
                      </div>

                      <div className="text-right text-xs">
                        <p className="font-black tabular-nums text-[#FFC629]">
                          {member.review_count} rev
                        </p>
                        {member.submission_count > 0 && (
                          <p className="text-[11px] text-[#A1A1AA]">
                            {member.submission_count} gems
                          </p>
                        )}
                      </div>
                    </Link>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      </section>

      <Footer />
    </main>
  );
}
