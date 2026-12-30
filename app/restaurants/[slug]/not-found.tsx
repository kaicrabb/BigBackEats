import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function RestaurantNotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />

      <section className="mx-auto flex flex-1 max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-xs font-black tracking-widest text-[#FFC629]">
          404 · SPOT NOT FOUND
        </p>
        <h1 className="mt-4 text-4xl font-black md:text-6xl">
          THIS SPOT IS OFF THE MENU.
        </h1>
        <p className="mt-4 text-[#A1A1AA]">
          We couldn&apos;t find that restaurant in our directory. Head back to
          Discover to find your next bite in Omaha.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link
            href="/discover"
            className="rounded-lg bg-[#FFC629] px-7 py-3.5 text-sm font-black text-black transition hover:bg-white"
          >
            EXPLORE ALL FOOD →
          </Link>
          <Link
            href="/"
            className="rounded-lg border border-white/20 px-7 py-3.5 text-sm font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
          >
            BACK HOME
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
