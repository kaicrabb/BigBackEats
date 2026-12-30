import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Footer } from "@/components/Footer";
import { LiteYouTubeEmbed } from "@/components/LiteYouTubeEmbed";
import { Navbar } from "@/components/Navbar";
import { RestaurantReviewsSection } from "@/components/RestaurantReviewsSection";
import { ShareButton } from "@/components/ShareButton";
import { formatBigBackScore, getBigBackTier } from "@/lib/scoring";
import {
  getAllPublishedRestaurantSlugs,
  getFeaturedRestaurantsByCity,
  getRestaurantBySlug,
} from "@/lib/supabase/restaurants";
import { getVideosForRestaurant } from "@/lib/supabase/videos";
import { getYouTubeWatchUrl } from "@/lib/youtube";

interface RestaurantPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const slugs = await getAllPublishedRestaurantSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: RestaurantPageProps): Promise<Metadata> {
  const { slug } = await params;
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    return {
      title: "Restaurant Not Found",
    };
  }

  const scoreText =
    restaurant.score !== null ? formatBigBackScore(restaurant.score) : null;
  const title = scoreText
    ? `${restaurant.name} (${scoreText}/10)`
    : restaurant.name;
  const description = scoreText
    ? `${restaurant.name} in ${restaurant.location} — BigBack Score ${scoreText}/10. ${restaurant.description}`
    : `${restaurant.name} in ${restaurant.location} on KaiBigBackEats. ${restaurant.description}`;

  return {
    title,
    description,
    openGraph: {
      title: `${title} | KaiBigBackEats`,
      description,
      images: [
        {
          url: restaurant.image,
          alt: restaurant.name,
        },
      ],
    },
  };
}

export default async function RestaurantProfilePage({
  params,
}: RestaurantPageProps) {
  const { slug } = await params;
  const restaurant = await getRestaurantBySlug(slug);

  if (!restaurant) {
    notFound();
  }

  const citySlug = restaurant.citySlug ?? "omaha";
  const [{ restaurants: cityRestaurants }, linkedVideos] = await Promise.all([
    getFeaturedRestaurantsByCity(citySlug, 6),
    getVideosForRestaurant(restaurant.slug),
  ]);
  const relatedRestaurants = cityRestaurants
    .filter((item) => item.slug !== restaurant.slug)
    .slice(0, 3);

  const primaryScore =
    restaurant.kaiScore ?? restaurant.communityScore ?? restaurant.score;
  const tier = primaryScore !== null ? getBigBackTier(primaryScore) : null;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
    `${restaurant.name}, ${restaurant.address}`
  )}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Restaurant",
    name: restaurant.name,
    description: restaurant.description,
    image: restaurant.image,
    servesCuisine: restaurant.cuisine,
    priceRange: restaurant.price,
    address: {
      "@type": "PostalAddress",
      streetAddress: restaurant.address,
      addressCountry: "US",
    },
    ...(restaurant.lat && restaurant.lng
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: restaurant.lat,
            longitude: restaurant.lng,
          },
        }
      : {}),
    ...(restaurant.phone ? { telephone: restaurant.phone } : {}),
    ...(restaurant.websiteUrl ? { url: restaurant.websiteUrl } : {}),
    ...(primaryScore !== null
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: formatBigBackScore(primaryScore),
            bestRating: "10",
            worstRating: "1",
            ratingCount: Math.max(1, restaurant.reviewCount ?? 1),
          },
        }
      : {}),
  };

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <Navbar />

      {/* Hero Banner */}
      <section className="relative overflow-hidden border-b border-white/10">
        <div className="relative min-h-[380px] w-full md:min-h-[440px]">
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center opacity-50"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/75 to-black/40" />

          <div className="relative z-10 mx-auto flex min-h-[380px] max-w-6xl flex-col justify-between px-6 py-10 md:min-h-[440px] md:px-12">
            {/* Breadcrumb */}
            <nav
              aria-label="Breadcrumb"
              className="flex flex-wrap items-center gap-2 text-xs font-bold tracking-wider text-[#A1A1AA]"
            >
              <Link href="/" className="transition hover:text-[#FFC629]">
                HOME
              </Link>
              <span>/</span>
              <Link href="/discover" className="transition hover:text-[#FFC629]">
                DISCOVER
              </Link>
              <span>/</span>
              <span className="text-white">{restaurant.name.toUpperCase()}</span>
            </nav>

            <div className="mt-10 max-w-3xl">
              <div className="flex flex-wrap items-center gap-3">
                {restaurant.tag && (
                  <span className="rounded-full bg-[#FFC629] px-3.5 py-1.5 text-xs font-black text-black">
                    {restaurant.tag}
                  </span>
                )}
                <span className="rounded-full border border-white/20 bg-black/60 px-3.5 py-1.5 text-xs font-bold tracking-wider text-white">
                  {restaurant.category.toUpperCase()} · {restaurant.price}
                </span>
                {tier && (
                  <span className="rounded-full border border-[#FFC629]/40 bg-black/60 px-3.5 py-1.5 text-xs font-black tracking-wider text-[#FFC629]">
                    {tier.label}
                  </span>
                )}
              </div>

              <h1 className="mt-5 text-4xl font-black leading-none md:text-6xl">
                {restaurant.name}
              </h1>

              <p className="mt-4 text-base text-[#A1A1AA] md:text-lg">
                {restaurant.location} · {restaurant.cuisine}
              </p>

              {/* Action Bar */}
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-[#FFC629] px-6 py-3 text-xs font-black tracking-wide text-black transition hover:bg-white"
                >
                  GET DIRECTIONS ↗
                </a>

                <ShareButton
                  title={`${restaurant.name} on KaiBigBackEats`}
                  text={`Check out ${restaurant.name} (${formatBigBackScore(primaryScore)}/10 BigBack Score) on KaiBigBackEats!`}
                />

                {restaurant.menuUrl && (
                  <a
                    href={restaurant.menuUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/20 px-5 py-3 text-xs font-black tracking-wide text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
                  >
                    VIEW MENU ↗
                  </a>
                )}

                {restaurant.websiteUrl && (
                  <a
                    href={restaurant.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg border border-white/20 px-5 py-3 text-xs font-black tracking-wide text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
                  >
                    WEBSITE ↗
                  </a>
                )}

                {restaurant.phone && (
                  <a
                    href={`tel:${restaurant.phone}`}
                    className="rounded-lg border border-white/20 px-5 py-3 text-xs font-black tracking-wide text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
                  >
                    CALL
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto max-w-6xl px-6 py-14 md:px-12">
        <div className="grid gap-8 lg:grid-cols-3">
          {/* Left 2 Columns */}
          <div className="space-y-8 lg:col-span-2">
            {/* Dual BigBack Score Card */}
            <section className="rounded-2xl border border-white/10 bg-[#222222] p-6 md:p-8">
              <p className="text-xs font-black tracking-widest text-[#FFC629]">
                OFFICIAL RATING BREAKDOWN
              </p>
              <h2 className="mt-2 text-2xl font-black text-white md:text-3xl">
                BIGBACK SCORE
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                {/* Kai's Official Score */}
                <div className="rounded-xl border border-[#FFC629]/30 bg-[#111111] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black tracking-widest text-[#FFC629]">
                      KAI&apos;S OFFICIAL SCORE
                    </span>
                    {tier && (
                      <span className="rounded-full bg-[#FFC629] px-2.5 py-1 text-[10px] font-black text-black">
                        {tier.label}
                      </span>
                    )}
                  </div>

                  <p className="mt-4 text-5xl font-black tabular-nums text-[#FFC629]">
                    {formatBigBackScore(restaurant.kaiScore)}
                    <span className="text-xl text-[#A1A1AA]">/10</span>
                  </p>

                  <p className="mt-3 text-sm text-[#A1A1AA]">
                    {restaurant.kaiVerdict ??
                      tier?.description ??
                      "Kai hasn't reviewed this spot yet — drop your BigBacker score below to put it on his radar!"}
                  </p>
                </div>

                {/* BigBackers Community Score */}
                <div className="rounded-xl border border-white/10 bg-[#111111] p-5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black tracking-widest text-white">
                      BIGBACKERS SCORE
                    </span>
                    <span className="text-xs font-bold text-[#A1A1AA]">
                      {restaurant.reviewCount ?? 0}{" "}
                      {(restaurant.reviewCount ?? 0) === 1 ? "REVIEW" : "REVIEWS"}
                    </span>
                  </div>

                  <p className="mt-4 text-5xl font-black tabular-nums text-white">
                    {formatBigBackScore(restaurant.communityScore)}
                    <span className="text-xl text-[#A1A1AA]">/10</span>
                  </p>

                  <p className="mt-3 text-sm text-[#A1A1AA]">
                    {restaurant.communityScore !== null &&
                    restaurant.communityScore !== undefined
                      ? "Weighted average of Flavor (45%), BigBack Factor (25%), Value (15%), and Vibe (15%)."
                      : "No BigBacker reviews yet. Community ratings are launching in the next release!"}
                  </p>
                </div>
              </div>
            </section>

            {/* About & Must-Order Dishes */}
            <section className="rounded-2xl border border-white/10 bg-[#222222] p-6 md:p-8">
              <h2 className="text-2xl font-black text-white">THE RUNDOWN</h2>
              <p className="mt-4 text-base leading-relaxed text-[#A1A1AA]">
                {restaurant.description}
              </p>

              {restaurant.mustOrderDishes &&
                restaurant.mustOrderDishes.length > 0 && (
                  <div className="mt-7">
                    <p className="text-xs font-black tracking-widest text-[#FFC629]">
                      MUST-ORDER DISHES
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {restaurant.mustOrderDishes.map((dish) => (
                        <span
                          key={dish}
                          className="rounded-full border border-[#FFC629]/40 bg-[#111111] px-4 py-2 text-sm font-bold text-white"
                        >
                          {dish}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
            </section>

            {/* Kai's YouTube Review */}
            <section className="rounded-2xl border border-white/10 bg-[#191919] p-6 md:p-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-black tracking-widest text-[#FFC629]">
                    STRAIGHT FROM KAI
                  </p>
                  <h2 className="mt-2 text-2xl font-black text-white">
                    VIDEO REVIEW
                  </h2>
                </div>
                <Link
                  href="/reviews"
                  className="text-xs font-black tracking-wider text-[#FFC629] transition hover:text-white"
                >
                  ALL REVIEWS →
                </Link>
              </div>

              {linkedVideos.length > 0 ? (
                <div className="mt-6 space-y-6">
                  {linkedVideos.map(({ video, timestampSeconds }) => (
                    <div
                      key={video.id}
                      className="overflow-hidden rounded-xl border border-white/10 bg-[#222222]"
                    >
                      <LiteYouTubeEmbed
                        youtubeVideoId={video.youtubeVideoId}
                        title={video.title}
                        thumbnailUrl={video.thumbnailUrl}
                        videoType={video.videoType}
                        durationSeconds={video.durationSeconds}
                        timestampSeconds={timestampSeconds}
                      />
                      <div className="flex flex-wrap items-center justify-between gap-3 p-4">
                        <h3 className="text-base font-black text-white">
                          {video.title}
                        </h3>
                        <a
                          href={getYouTubeWatchUrl(
                            video.youtubeVideoId,
                            timestampSeconds
                          )}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs font-black tracking-wider text-[#FFC629] transition hover:text-white"
                        >
                          OPEN ON YOUTUBE ↗
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-[#A1A1AA]">
                  Kai hasn&apos;t linked a YouTube review for {restaurant.name}{" "}
                  yet. Check out the{" "}
                  <Link
                    href="/reviews"
                    className="font-bold text-[#FFC629] hover:underline"
                  >
                    reviews hub
                  </Link>{" "}
                  for the latest drops.
                </p>
              )}
            </section>

            {/* BigBacker Community Reviews */}
            <RestaurantReviewsSection
              restaurantId={restaurant.id}
              restaurantSlug={restaurant.slug}
              restaurantName={restaurant.name}
            />
          </div>

          {/* Right Sidebar: Location & Quick Info */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-white/10 bg-[#222222] p-6">
              <p className="text-xs font-black tracking-widest text-[#FFC629]">
                LOCATION &amp; INFO
              </p>

              <dl className="mt-5 space-y-4 text-sm">
                <div>
                  <dt className="font-bold text-[#A1A1AA]">ADDRESS</dt>
                  <dd className="mt-1 font-semibold text-white">
                    {restaurant.address}
                  </dd>
                </div>

                {restaurant.neighborhood && (
                  <div>
                    <dt className="font-bold text-[#A1A1AA]">NEIGHBORHOOD</dt>
                    <dd className="mt-1 font-semibold text-white">
                      {restaurant.neighborhood}
                    </dd>
                  </div>
                )}

                <div>
                  <dt className="font-bold text-[#A1A1AA]">CUISINE</dt>
                  <dd className="mt-1 font-semibold text-white">
                    {restaurant.cuisine} ({restaurant.category})
                  </dd>
                </div>

                <div>
                  <dt className="font-bold text-[#A1A1AA]">PRICE TIER</dt>
                  <dd className="mt-1 font-black text-[#FFC629]">
                    {restaurant.price}
                  </dd>
                </div>

                {restaurant.instagramHandle && (
                  <div>
                    <dt className="font-bold text-[#A1A1AA]">INSTAGRAM</dt>
                    <dd className="mt-1 font-semibold text-white">
                      @{restaurant.instagramHandle.replace(/^@/, "")}
                    </dd>
                  </div>
                )}
              </dl>

              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 block w-full rounded-lg bg-[#FFC629] py-3.5 text-center text-xs font-black tracking-wide text-black transition hover:bg-white"
              >
                OPEN IN GOOGLE MAPS ↗
              </a>

              <Link
                href="/discover"
                className="mt-3 block w-full rounded-lg border border-white/20 py-3 text-center text-xs font-black tracking-wide text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
              >
                ← BACK TO DISCOVER
              </Link>
            </div>
          </aside>
        </div>

        {/* Related Spots in the Same City */}
        {relatedRestaurants.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-14">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-black tracking-widest text-[#FFC629]">
                  KEEP EATING
                </p>
                <h2 className="mt-2 text-3xl font-black text-white">
                  MORE SPOTS IN OMAHA
                </h2>
              </div>

              <Link
                href="/discover"
                className="text-xs font-black tracking-wider text-[#FFC629] transition hover:text-white"
              >
                VIEW ALL SPOTS →
              </Link>
            </div>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedRestaurants.map((spot) => (
                <Link
                  key={spot.id}
                  href={`/restaurants/${spot.slug}`}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-[#222222] transition hover:-translate-y-1 hover:border-[#FFC629]"
                >
                  <div className="relative h-48 w-full">
                    <Image
                      src={spot.image}
                      alt={spot.name}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                      className="object-cover"
                    />
                    {spot.tag && (
                      <span className="absolute left-3 top-3 rounded-full bg-[#FFC629] px-3 py-1 text-[11px] font-black text-black">
                        {spot.tag}
                      </span>
                    )}
                  </div>
                  <div className="p-5">
                    <p className="text-xs font-bold tracking-widest text-[#FFC629]">
                      {spot.category.toUpperCase()} · {spot.price}
                    </p>
                    <h3 className="mt-2 text-xl font-black text-white transition group-hover:text-[#FFC629]">
                      {spot.name}
                    </h3>
                    <div className="mt-3 flex items-center justify-between text-sm">
                      <span className="text-[#A1A1AA]">{spot.location}</span>
                      <span className="font-black tabular-nums text-[#FFC629]">
                        {formatBigBackScore(spot.score)}/10
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>

      <Footer />
    </main>
  );
}
