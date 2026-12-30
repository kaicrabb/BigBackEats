import type { Metadata } from "next";
import { Suspense } from "react";
import { DiscoverDirectory } from "@/components/DiscoverDirectory";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getPublishedRestaurantsByCity } from "@/lib/supabase/restaurants";

export const metadata: Metadata = {
  title: "Discover Omaha Food Spots",
  description:
    "Search and filter Omaha's best local restaurants, hidden gems, and BigBack Scores by neighborhood, cuisine, and price tier.",
};

function DiscoverSkeleton() {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
      <div className="h-10 w-64 animate-pulse rounded-lg bg-[#222222]" />
      <div className="mt-8 h-48 animate-pulse rounded-2xl bg-[#222222]" />
      <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((item) => (
          <div
            key={item}
            className="h-96 animate-pulse rounded-xl bg-[#222222]"
          />
        ))}
      </div>
    </section>
  );
}

export default async function DiscoverPage() {
  const { restaurants } = await getPublishedRestaurantsByCity("omaha");

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <Navbar />
      <Suspense fallback={<DiscoverSkeleton />}>
        <DiscoverDirectory restaurants={restaurants} cityLabel="Omaha, NE" />
      </Suspense>
      <Footer />
    </main>
  );
}
