"use client";

import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { CityRow } from "@/lib/supabase/types";

const submissionSchema = z.object({
  cityId: z.string().uuid("Please choose a valid city."),
  name: z
    .string()
    .trim()
    .min(2, "Restaurant name must be at least 2 characters.")
    .max(120),
  neighborhood: z.string().trim().max(80).optional(),
  address: z.string().trim().max(200).optional(),
  categorySuggestion: z.string().trim().min(1, "Pick a food category."),
  cuisine: z.string().trim().max(80).optional(),
  priceTier: z.number().int().min(1).max(4),
  mustOrderDish: z.string().trim().max(120).optional(),
  pitch: z
    .string()
    .trim()
    .min(15, "Tell Kai and the BigBackers why this spot deserves a visit (15+ chars).")
    .max(1500),
  referenceUrl: z
    .string()
    .trim()
    .optional()
    .refine(
      (val) => !val || /^https?:\/\//i.test(val),
      "Link must start with http:// or https://"
    ),
});

const CATEGORY_CHOICES = [
  "Burgers",
  "BBQ",
  "Wings",
  "Tacos",
  "Pizza",
  "Seafood",
  "Chicken",
  "Soul Food",
  "Desserts",
  "Food Trucks",
  "Late Night",
  "Other",
];

interface ExistingSpotSummary {
  name: string;
  slug: string;
}

interface SubmitSpotFormProps {
  cities: readonly CityRow[];
  existingSpots: readonly ExistingSpotSummary[];
}

export function SubmitSpotForm({ cities, existingSpots }: SubmitSpotFormProps) {
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(!configured);

  const defaultCityId = cities[0]?.id ?? "";
  const [cityId, setCityId] = useState(defaultCityId);
  const [name, setName] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [address, setAddress] = useState("");
  const [categorySuggestion, setCategorySuggestion] = useState("Burgers");
  const [cuisine, setCuisine] = useState("");
  const [priceTier, setPriceTier] = useState(2);
  const [mustOrderDish, setMustOrderDish] = useState("");
  const [pitch, setPitch] = useState("");
  const [referenceUrl, setReferenceUrl] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [submittedName, setSubmittedName] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) {
      return;
    }

    const supabase = createSupabaseBrowserClient();
    supabase.auth.getUser().then(({ data }) => {
      setUser(data.user ?? null);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setAuthReady(true);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [configured]);

  const duplicateMatches = useMemo(() => {
    const query = name.trim().toLowerCase();
    if (query.length < 3) return [];
    return existingSpots
      .filter((spot) => spot.name.toLowerCase().includes(query))
      .slice(0, 3);
  }, [name, existingSpots]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);

    if (!user) {
      setErrorMessage("Please sign in before submitting a restaurant.");
      return;
    }

    const parsed = submissionSchema.safeParse({
      cityId,
      name,
      neighborhood,
      address,
      categorySuggestion,
      cuisine,
      priceTier,
      mustOrderDish,
      pitch,
      referenceUrl,
    });

    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? "Please check the form fields."
      );
      return;
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from("restaurant_submissions").insert({
        submitted_by: user.id,
        city_id: parsed.data.cityId,
        name: parsed.data.name,
        neighborhood: parsed.data.neighborhood || null,
        address: parsed.data.address || null,
        category_suggestion: parsed.data.categorySuggestion,
        cuisine: parsed.data.cuisine || null,
        price_tier: parsed.data.priceTier,
        must_order_dish: parsed.data.mustOrderDish || null,
        pitch: parsed.data.pitch,
        reference_url: parsed.data.referenceUrl || null,
        status: "pending",
      });

      if (error) throw error;

      setSubmittedName(parsed.data.name);
      setName("");
      setNeighborhood("");
      setAddress("");
      setCuisine("");
      setMustOrderDish("");
      setPitch("");
      setReferenceUrl("");
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not submit your spot."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (!authReady) {
    return (
      <div className="h-96 w-full animate-pulse rounded-2xl bg-[#222222]" />
    );
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-white/10 bg-[#222222] p-8 text-center md:p-12">
        <p className="text-xs font-black tracking-widest text-[#FFC629]">
          BIGBACKERS ONLY
        </p>
        <h2 className="mt-3 text-3xl font-black text-white">
          SIGN IN TO SUBMIT A HIDDEN GEM
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#A1A1AA]">
          We credit the discovering BigBacker when a submitted restaurant goes
          live in the directory. Sign in or create a free account to drop your
          pick.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            href="/login?next=%2Fsubmit"
            className="rounded-lg bg-[#FFC629] px-7 py-3.5 text-sm font-black text-black transition hover:bg-white"
          >
            SIGN IN →
          </Link>
          <Link
            href="/signup?next=%2Fsubmit"
            className="rounded-lg border border-white/20 px-7 py-3.5 text-sm font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
          >
            JOIN BIGBACKERS
          </Link>
        </div>
      </div>
    );
  }

  if (submittedName) {
    return (
      <div className="rounded-2xl border border-[#FFC629] bg-[#222222] p-8 text-center md:p-12">
        <p className="text-xs font-black tracking-widest text-[#FFC629]">
          SUBMISSION RECEIVED
        </p>
        <h2 className="mt-3 text-3xl font-black text-white">
          THANK YOU, BIGBACKER!
        </h2>
        <p className="mx-auto mt-3 max-w-md text-sm text-[#A1A1AA]">
          <strong className="text-white">{submittedName}</strong> is now in the
          queue for Kai&apos;s team to review and add to the directory.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setSubmittedName(null)}
            className="rounded-lg bg-[#FFC629] px-7 py-3.5 text-sm font-black text-black transition hover:bg-white"
          >
            SUBMIT ANOTHER SPOT
          </button>
          <Link
            href="/discover"
            className="rounded-lg border border-white/20 px-7 py-3.5 text-sm font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
          >
            BACK TO DISCOVER
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-white/10 bg-[#222222] p-6 md:p-8"
    >
      {errorMessage && (
        <div
          role="alert"
          className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {/* Restaurant Name + Duplicate Check */}
      <div>
        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          RESTAURANT NAME *
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
            placeholder="e.g. Big Joe's Smash Shack"
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
          />
        </label>

        {duplicateMatches.length > 0 && (
          <div className="mt-3 rounded-lg border border-[#FFC629]/40 bg-[#FFC629]/10 p-3.5 text-xs text-[#FFC629]">
            <p className="font-black">
              LOOKS LIKE THIS SPOT MIGHT ALREADY BE IN OUR DIRECTORY:
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              {duplicateMatches.map((spot) => (
                <Link
                  key={spot.slug}
                  href={`/restaurants/${spot.slug}`}
                  className="rounded-md bg-black/60 px-3 py-1.5 font-bold text-white transition hover:text-[#FFC629]"
                >
                  {spot.name} — Rate It →
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* City & Neighborhood */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          CITY *
          <select
            value={cityId}
            onChange={(event) => setCityId(event.target.value)}
            required
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
          >
            {cities.map((city) => (
              <option key={city.id} value={city.id}>
                {city.name}, {city.state_code}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          NEIGHBORHOOD
          <input
            type="text"
            value={neighborhood}
            onChange={(event) => setNeighborhood(event.target.value)}
            placeholder="e.g. Benson, Old Market, West Omaha"
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
          />
        </label>
      </div>

      {/* Address */}
      <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
        STREET ADDRESS (OPTIONAL)
        <input
          type="text"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
          placeholder="e.g. 6015 Maple St, Omaha, NE"
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
        />
      </label>

      {/* Category, Cuisine & Price */}
      <div className="grid gap-4 sm:grid-cols-3">
        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          CATEGORY *
          <select
            value={categorySuggestion}
            onChange={(event) => setCategorySuggestion(event.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
          >
            {CATEGORY_CHOICES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          CUISINE
          <input
            type="text"
            value={cuisine}
            onChange={(event) => setCuisine(event.target.value)}
            placeholder="e.g. Mexican, BBQ"
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
          />
        </label>

        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          PRICE TIER *
          <select
            value={priceTier}
            onChange={(event) => setPriceTier(Number(event.target.value))}
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
          >
            <option value={1}>$ (Budget)</option>
            <option value={2}>$$ (Moderate)</option>
            <option value={3}>$$$ (Upscale)</option>
            <option value={4}>$$$$ (Splurge)</option>
          </select>
        </label>
      </div>

      {/* Must-Order Dish & Reference URL */}
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          MUST-ORDER DISH
          <input
            type="text"
            value={mustOrderDish}
            onChange={(event) => setMustOrderDish(event.target.value)}
            placeholder="e.g. Birria Quesatacos"
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
          />
        </label>

        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          WEBSITE / INSTAGRAM / MAPS LINK
          <input
            type="url"
            value={referenceUrl}
            onChange={(event) => setReferenceUrl(event.target.value)}
            placeholder="https://..."
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
          />
        </label>
      </div>

      {/* Pitch */}
      <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
        WHY SHOULD BIGBACKERS TRY THIS SPOT? *
        <textarea
          value={pitch}
          onChange={(event) => setPitch(event.target.value)}
          required
          minLength={15}
          maxLength={1500}
          rows={4}
          placeholder="Tell Kai what makes this spot hit—flavor, portions, hidden-gem energy..."
          className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-[#FFC629] py-4 text-sm font-black text-black transition hover:bg-white disabled:opacity-60"
      >
        {submitting ? "SUBMITTING SPOT..." : "SUBMIT HIDDEN GEM →"}
      </button>
    </form>
  );
}
