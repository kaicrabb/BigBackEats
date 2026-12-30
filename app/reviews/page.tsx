import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { ReviewsHub } from "@/components/ReviewsHub";
import { getPublishedReviewVideos } from "@/lib/supabase/videos";

export const metadata: Metadata = {
  title: "Kai's Video Reviews",
  description:
    "Watch Kai's latest YouTube food reviews and Shorts across Omaha, Nebraska—linked directly to official BigBack Scores and restaurant profiles.",
};

export default async function ReviewsPage() {
  const { videos } = await getPublishedReviewVideos();

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <Navbar />
      <ReviewsHub videos={videos} />
      <Footer />
    </main>
  );
}
