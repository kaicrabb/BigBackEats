"use client";

import Link from "next/link";
import { Suspense, useCallback, useState } from "react";
import { AuthNavButton } from "./AuthNavButton";
import { CitySwitcher } from "./CitySwitcher";
import { MobileNavigation, type NavLinkItem } from "./MobileNavigation";

const NAV_LINKS: readonly NavLinkItem[] = [
  { label: "DISCOVER", href: "/discover" },
  { label: "KAI'S REVIEWS", href: "/reviews" },
  { label: "COMMUNITY", href: "/community" },
  { label: "SUBMIT A SPOT", href: "/submit" },
  { label: "SAVED", href: "/saved" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMenu = useCallback(() => {
    setMobileMenuOpen(false);
  }, []);

  return (
    <>
      <nav
        aria-label="Primary navigation"
        className="sticky top-0 z-40 flex items-center justify-between border-b border-white/10 bg-[#111111]/95 px-6 py-5 backdrop-blur md:px-12"
      >
        <div className="flex items-center gap-3">
          <Link href="/" className="text-xl font-black text-white">
            <span className="text-[#FFC629]">KAI</span>
            BIGBACKEATS<span className="text-[#FFC629]">.</span>
          </Link>
          <div className="hidden sm:block">
            <Suspense
              fallback={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#222222] px-3 py-1.5 text-[11px] font-black tracking-wider text-white">
                  <span className="text-[#FFC629]">●</span>
                  <span>OMAHA, NE</span>
                </span>
              }
            >
              <CitySwitcher />
            </Suspense>
          </div>
        </div>

        <div className="hidden gap-8 text-sm font-bold md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="transition hover:text-[#FFC629]"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <AuthNavButton />
          </div>

          <Link
            href="/discover"
            className="rounded-full bg-[#FFC629] px-5 py-3 text-xs font-black text-black transition hover:bg-white"
          >
            FIND FOOD
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-[#222222] text-white transition hover:border-[#FFC629] hover:text-[#FFC629] md:hidden"
          >
            <svg
              aria-hidden="true"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              strokeLinecap="round"
            >
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>
      </nav>

      <MobileNavigation
        isOpen={mobileMenuOpen}
        links={NAV_LINKS}
        onClose={closeMenu}
      />
    </>
  );
}
