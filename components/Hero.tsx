import Image from "next/image";

const HERO_IMAGE_URL =
  "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=1800";

export function Hero() {
  return (
    <section className="relative flex min-h-[520px] items-center overflow-hidden px-6 py-20 md:px-16">
      <Image
        src={HERO_IMAGE_URL}
        alt="Grilled street food platter"
        fill
        priority
        sizes="100vw"
        className="object-cover object-center opacity-40"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-black/20" />

      <div className="relative z-10 max-w-3xl">
        <p className="mb-6 inline-block rounded-full border border-[#FFC629]/50 px-4 py-2 text-xs font-black tracking-widest text-[#FFC629]">
          THE FOOD DISCOVERY EXPERIENCE
        </p>

        <h1 className="text-5xl font-black leading-none md:text-8xl">
          FIND IT.
          <br />
          EAT IT.
          <br />
          RATE IT.
          <br />
          <span className="text-[#FFC629]">SHARE IT.</span>
        </h1>

        <p className="mt-7 max-w-xl text-lg text-[#A1A1AA]">
          Discover the best local food spots, hidden gems, and restaurants worth
          talking about.
        </p>

        <a
          href="#discover"
          className="mt-9 inline-block rounded-lg bg-[#FFC629] px-8 py-4 font-black text-black transition hover:bg-white"
        >
          EXPLORE FOOD →
        </a>
      </div>
    </section>
  );
}
