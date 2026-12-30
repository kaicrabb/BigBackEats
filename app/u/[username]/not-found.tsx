import Link from "next/link";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";

export default function ProfileNotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-[#111111] text-white">
      <Navbar />
      <section className="mx-auto flex flex-1 max-w-2xl flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-xs font-black tracking-widest text-[#FFC629]">
          404 · BIGBACKER NOT FOUND
        </p>
        <h1 className="mt-4 text-4xl font-black md:text-5xl">
          NO PROFILE AT THAT HANDLE.
        </h1>
        <p className="mt-4 text-[#A1A1AA]">
          We couldn&apos;t find a BigBacker with that username. Check out the
          Community Hub to see active food scouts in Omaha.
        </p>
        <Link
          href="/community"
          className="mt-8 rounded-lg bg-[#FFC629] px-7 py-3.5 text-sm font-black text-black transition hover:bg-white"
        >
          VISIT COMMUNITY HUB →
        </Link>
      </section>
      <Footer />
    </main>
  );
}
