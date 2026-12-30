import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { SavedSpotsView } from "@/components/SavedSpotsView";
import { getPublishedRestaurantsByCity } from "@/lib/supabase/restaurants";

export const metadata: Metadata = {
  title: "Saved Spots",
  description:
    "Your saved Omaha restaurants and must-try hidden gems on KaiBigBackEats.",
};

export default async function SavedPage() {
  const { restaurants } = await getPublishedRestaurantsByCity("omaha");

  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />
      <div className="flex-1">
        <SavedSpotsView allRestaurants={restaurants} />
      </div>
      <Footer />
    </main>
  );
}
