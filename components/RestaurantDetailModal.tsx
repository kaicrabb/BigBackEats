"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import type { Restaurant } from "@/data/restaurants";
import { formatBigBackScore } from "@/lib/scoring";

interface RestaurantDetailModalProps {
  restaurant: Restaurant | null;
  isSaved: boolean;
  onToggleSaved: (id: string) => void;
  onClose: () => void;
}

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function RestaurantDetailModal({
  restaurant,
  isSaved,
  onToggleSaved,
  onClose,
}: RestaurantDetailModalProps) {
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!restaurant) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusTimer = window.setTimeout(() => {
      const dialog = dialogRef.current;
      if (!dialog) return;
      const firstFocusable = dialog.querySelector<HTMLElement>(FOCUSABLE_SELECTOR);
      (firstFocusable ?? dialog).focus();
    }, 0);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key === "Tab" && dialogRef.current) {
        const focusables = Array.from(
          dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [restaurant, onClose]);

  if (!restaurant) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="restaurant-modal-title"
        tabIndex={-1}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-white/10 bg-[#222222] outline-none"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="relative h-64 w-full">
          <Image
            src={restaurant.image}
            alt={restaurant.name}
            fill
            sizes="(max-width: 640px) 100vw, 512px"
            className="object-cover"
          />

          <button
            type="button"
            onClick={onClose}
            aria-label={`Close ${restaurant.name} details`}
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-black/80 text-sm font-black text-white transition hover:text-[#FFC629]"
          >
            ✕
          </button>
        </div>

        <div className="p-6">
          <p className="text-sm font-black text-[#FFC629]">
            {restaurant.category.toUpperCase()}
          </p>

          <h3
            id="restaurant-modal-title"
            className="mt-2 text-3xl font-black text-white"
          >
            {restaurant.name}
          </h3>

          <p className="mt-3 text-[#A1A1AA]">{restaurant.description}</p>

          <div className="mt-6 flex items-center justify-between">
            <span className="text-[#A1A1AA]">BIGBACK SCORE</span>
            <span className="text-2xl font-black tabular-nums text-[#FFC629]">
              {formatBigBackScore(restaurant.score)}/10
            </span>
          </div>

          <p className="mt-5 text-sm text-[#A1A1AA]">{restaurant.address}</p>

          <Link
            href={`/restaurants/${restaurant.slug}`}
            onClick={onClose}
            className="mt-6 block w-full rounded-lg bg-[#FFC629] py-4 text-center font-black text-black transition hover:bg-white"
          >
            VIEW FULL PROFILE →
          </Link>

          <button
            type="button"
            onClick={() => onToggleSaved(restaurant.id)}
            className="mt-3 w-full rounded-lg border border-white/20 py-3 font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
          >
            {isSaved ? "REMOVE FROM SAVED" : "SAVE THIS RESTAURANT"}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="mt-3 w-full rounded-lg border border-white/10 py-3 text-sm font-bold text-[#A1A1AA] transition hover:text-white"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
}
