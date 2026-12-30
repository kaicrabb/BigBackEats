"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface CityOption {
  slug: string;
  name: string;
  state_code: string;
}

const DEFAULT_CITIES: CityOption[] = [
  { slug: "omaha", name: "Omaha", state_code: "NE" },
];

export function CitySwitcher() {
  const pathname = usePathname();
  const [cities, setCities] = useState<CityOption[]>(DEFAULT_CITIES);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    supabase
      .from("cities")
      .select("slug, name, state_code")
      .eq("is_active", true)
      .order("launch_order", { ascending: true })
      .then(({ data, error }) => {
        if (active && !error && data && data.length > 0) {
          setCities(data as CityOption[]);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const firstSegment = pathname.split("/").filter(Boolean)[0] ?? "";
  const activeCity =
    cities.find((c) => c.slug === firstSegment) ?? cities[0] ?? DEFAULT_CITIES[0];

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-haspopup="listbox"
        className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#222222] px-3 py-1.5 text-[11px] font-black tracking-wider text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
      >
        <span className="text-[#FFC629]">●</span>
        <span>
          {activeCity.name.toUpperCase()}, {activeCity.state_code}
        </span>
        <span aria-hidden="true" className="text-[9px] text-[#A1A1AA]">
          ▾
        </span>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Select city"
          className="absolute left-0 mt-2 w-56 overflow-hidden rounded-xl border border-white/15 bg-[#191919] shadow-2xl"
        >
          <div className="border-b border-white/10 px-4 py-2.5 text-[10px] font-black tracking-widest text-[#A1A1AA]">
            ACTIVE CITIES
          </div>

          <div className="py-1">
            {cities.map((city) => {
              const isCurrent = city.slug === activeCity.slug;
              return (
                <Link
                  key={city.slug}
                  href={`/${city.slug}`}
                  onClick={() => setOpen(false)}
                  className={`flex items-center justify-between px-4 py-2.5 text-xs font-black transition ${
                    isCurrent
                      ? "bg-[#FFC629]/15 text-[#FFC629]"
                      : "text-white hover:bg-[#222222] hover:text-[#FFC629]"
                  }`}
                >
                  <span>
                    {city.name}, {city.state_code}
                  </span>
                  {isCurrent && <span>✓</span>}
                </Link>
              );
            })}
          </div>

          <div className="border-t border-white/10 px-4 py-2.5 text-[11px] text-[#A1A1AA]">
            More cities launching soon!
          </div>
        </div>
      )}
    </div>
  );
}
