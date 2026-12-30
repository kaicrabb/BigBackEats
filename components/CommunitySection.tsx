import Link from "next/link";

export function CommunitySection() {
  return (
    <section
      id="community"
      className="scroll-mt-20 bg-[#FFC629] px-6 py-20 text-center text-black"
    >
      <p className="font-black tracking-widest">POWERED BY THE COMMUNITY</p>
      <h2 className="mt-4 text-5xl font-black md:text-7xl">
        WHAT&apos;S UP, BIGBACKERS?
      </h2>
      <p className="mx-auto mt-5 max-w-xl text-lg">
        Know a hidden gem? Help us discover the next big food spot.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          href="/submit"
          className="rounded-lg bg-black px-8 py-4 text-sm font-black text-[#FFC629] transition hover:bg-[#222222]"
        >
          SUBMIT A HIDDEN GEM →
        </Link>
        <Link
          href="/signup"
          className="rounded-lg border-2 border-black px-8 py-4 text-sm font-black text-black transition hover:bg-black hover:text-white"
        >
          JOIN BIGBACKERS
        </Link>
      </div>
    </section>
  );
}
