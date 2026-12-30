import { CommunitySection } from "@/components/CommunitySection";
import { DiscoverySection } from "@/components/DiscoverySection";
import { Footer } from "@/components/Footer";
import { Hero } from "@/components/Hero";
import { Navbar } from "@/components/Navbar";
import { ReviewsSection } from "@/components/ReviewsSection";
import { getFeaturedRestaurantsByCity } from "@/lib/supabase/restaurants";
import { getPublishedReviewVideos } from "@/lib/supabase/videos";

export default async function Home() {
  const [{ restaurants }, { videos }] = await Promise.all([
    getFeaturedRestaurantsByCity("omaha", 12),
    getPublishedReviewVideos(),
  ]);

  return (
    <main className="min-h-screen bg-[#111111] text-white">
      <Navbar />
      <Hero />
      <DiscoverySection restaurants={restaurants} />
      <ReviewsSection videos={videos.slice(0, 3)} />
      <CommunitySection />
      <Footer />
    </main>
  );
}
