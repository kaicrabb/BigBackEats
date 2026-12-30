import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DiscoverDirectory } from "@/components/DiscoverDirectory";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import {
  getActiveCities,
  getCityBySlug,
  getPublishedRestaurantsByCity,
} from "@/lib/supabase/restaurants";

interface CityPageProps {
  params: Promise<{ city: string }>;
}

export async function generateStaticParams() {
  const cities = await getActiveCities();
  return cities.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({
  params,
}: CityPageProps): Promise<Metadata> {
  const { city: citySlug } = await params;
  const city = await getCityBySlug(citySlug);

  if (!city) {
    return { title: "City Not Found" };
  }

  const label = `${city.name}, ${city.state_code}`;
  return {
    title: `Best Food Spots in ${label}`,
    description: `Discover the best local restaurants, hidden gems, and BigBack Scores in ${label} on KaiBigBackEats.`,
  };
}

function CitySkeleton() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-[#222222]" />
      <div className="mt-8 h-48 animate-pulse rounded-2xl bg-[#222222]" />
    </section>
  );
}

export default async function CityDiscoveryPage({ params }: CityPageProps) {
  const { city: citySlug } = await params;
  const city = await getCityBySlug(citySlug);

  if (!city) {
    notFound();
  }

  const { restaurants } = await getPublishedRestaurantsByCity(city.slug);
  const cityLabel = `${city.name}, ${city.state_code}`;

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <Navbar />
      <Suspense fallback={<CitySkeleton />}>
        <DiscoverDirectory
          restaurants={restaurants}
          cityLabel={cityLabel}
          citySlug={city.slug}
          centerLat={city.centerLat}
          centerLng={city.centerLng}
          defaultZoom={city.default_zoom}
        />
      </Suspense>
      <Footer />
    </main>
  );
}
