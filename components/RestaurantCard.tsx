import Image from "next/image";
import Link from "next/link";
import type { Restaurant } from "@/data/restaurants";
import { formatBigBackScore } from "@/lib/scoring";

interface RestaurantCardProps {
  restaurant: Restaurant;
  isSaved: boolean;
  distanceMiles?: number;
  onToggleSaved: (id: string) => void;
  onSelect?: (id: string) => void;
}

export function RestaurantCard({
  restaurant,
  isSaved,
  distanceMiles,
  onToggleSaved,
  onSelect,
}: RestaurantCardProps) {
  const profileHref = `/restaurants/${restaurant.slug}`;

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#222222] transition hover:-translate-y-1 hover:border-[#FFC629]">
      <div className="relative h-60 w-full">
        <Link
          href={profileHref}
          aria-label={`View ${restaurant.name} profile`}
          className="block h-full w-full"
        >
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
          />
        </Link>

        {restaurant.tag && (
          <span className="pointer-events-none absolute left-4 top-4 rounded-full bg-[#FFC629] px-3 py-2 text-xs font-black text-black">
            {restaurant.tag}
          </span>
        )}

        <button
          type="button"
          onClick={() => onToggleSaved(restaurant.id)}
          aria-label={
            isSaved
              ? `Remove ${restaurant.name} from saved restaurants`
              : `Save ${restaurant.name}`
          }
          aria-pressed={isSaved}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/80 text-xl text-white transition hover:scale-105 hover:text-[#FFC629]"
        >
          {isSaved ? "♥" : "♡"}
        </button>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold tracking-widest text-[#FFC629]">
          {restaurant.category.toUpperCase()} · {restaurant.price}
        </p>

        <h4 className="mt-3 text-2xl font-black text-white">
          <Link
            href={profileHref}
            className="transition hover:text-[#FFC629]"
          >
            {restaurant.name}
          </Link>
        </h4>

        <div className="mt-2 flex items-center justify-between gap-2 text-sm text-[#A1A1AA]">
          <span>{restaurant.location}</span>
          {distanceMiles !== undefined && (
            <span className="shrink-0 rounded-full border border-[#FFC629]/40 bg-[#111111] px-2.5 py-0.5 text-xs font-black tabular-nums text-[#FFC629]">
              {distanceMiles.toFixed(1)} mi
            </span>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <span className="text-sm text-[#A1A1AA]">BIGBACK SCORE</span>
          {restaurant.score !== null ? (
            <span className="text-2xl font-black tabular-nums text-[#FFC629]">
              {formatBigBackScore(restaurant.score)}/10
            </span>
          ) : (
            <span className="rounded-full border border-white/15 bg-[#111111] px-3 py-1 text-[11px] font-black tracking-wider text-[#A1A1AA]">
              UNRATED
            </span>
          )}
        </div>

        <div className="mt-6 flex gap-2 pt-2">
          <Link
            href={profileHref}
            className="flex-1 rounded-lg border border-white/20 py-3 text-center text-sm font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
          >
            VIEW PROFILE →
          </Link>

          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(restaurant.id)}
              aria-label={`Quick preview ${restaurant.name}`}
              className="rounded-lg border border-white/15 bg-[#191919] px-3.5 py-3 text-xs font-black text-[#A1A1AA] transition hover:border-[#FFC629] hover:text-[#FFC629]"
            >
              QUICK
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
