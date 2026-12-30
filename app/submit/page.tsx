import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SubmitSpotForm } from "@/components/SubmitSpotForm";
import {
  getActiveCities,
  getPublishedRestaurantsByCity,
} from "@/lib/supabase/restaurants";

export const metadata: Metadata = {
  title: "Submit a Hidden Gem",
  description:
    "Know an underrated restaurant or food truck in Omaha? Submit it to KaiBigBackEats and help the BigBackers community discover it.",
};

export default async function SubmitPage() {
  const [cities, { restaurants }] = await Promise.all([
    getActiveCities(),
    getPublishedRestaurantsByCity("omaha"),
  ]);

  const existingSpots = restaurants.map((r) => ({
    name: r.name,
    slug: r.slug,
  }));

  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />

      <section className="mx-auto w-full max-w-3xl flex-1 px-6 py-12 md:px-12">
        <p className="text-xs font-black tracking-widest text-[#FFC629]">
          POWERED BY BIGBACKERS
        </p>
        <h1 className="mt-2 text-4xl font-black text-white md:text-5xl">
          SUBMIT A HIDDEN GEM.
        </h1>
        <p className="mt-3 text-[#A1A1AA]">
          Put your favorite local spot, hole-in-the-wall, or food truck on
          Kai&apos;s radar. Once approved, it goes live in the directory.
        </p>

        <div className="mt-8">
          <SubmitSpotForm cities={cities} existingSpots={existingSpots} />
        </div>
      </section>

      <Footer />
    </main>
  );
}
