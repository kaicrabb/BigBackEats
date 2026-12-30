"use client";

import Link from "next/link";
import { useEffect } from "react";
import { AuthNavButton } from "./AuthNavButton";

export interface NavLinkItem {
  label: string;
  href: string;
}

interface MobileNavigationProps {
  isOpen: boolean;
  links: readonly NavLinkItem[];
  onClose: () => void;
}

export function MobileNavigation({
  isOpen,
  links,
  onClose,
}: MobileNavigationProps) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 md:hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Mobile navigation"
    >
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative z-10 flex flex-col border-b border-white/10 bg-[#111111] px-6 pb-8 pt-5 shadow-2xl">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            onClick={onClose}
            className="text-xl font-black text-white"
          >
            <span className="text-[#FFC629]">KAI</span>
            BIGBACKEATS<span className="text-[#FFC629]">.</span>
          </Link>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation menu"
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#222222] text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
          >
            <span aria-hidden="true" className="text-lg font-black leading-none">
              ✕
            </span>
          </button>
        </div>

        <nav className="mt-6 flex flex-col gap-2" aria-label="Mobile links">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className="rounded-lg px-4 py-3 text-base font-black tracking-wide text-white transition hover:bg-[#222222] hover:text-[#FFC629]"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-6 space-y-3">
          <Link
            href="/discover"
            onClick={onClose}
            className="block w-full rounded-full bg-[#FFC629] px-5 py-3.5 text-center text-xs font-black tracking-wide text-black transition hover:bg-white"
          >
            FIND FOOD
          </Link>
          <AuthNavButton compact onAction={onClose} />
        </div>
      </div>
    </div>
  );
}
