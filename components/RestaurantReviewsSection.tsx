"use client";

import type { User } from "@supabase/supabase-js";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { z } from "zod";
import {
  calculateWeightedBigBackScore,
  formatBigBackScore,
  getBigBackTier,
} from "@/lib/scoring";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const reviewSchema = z.object({
  flavor: z.number().min(1).max(10),
  portion: z.number().min(1).max(10),
  value: z.number().min(1).max(10),
  vibe: z.number().min(1).max(10),
  mustOrderDish: z.string().trim().max(100).optional(),
  visitType: z.enum(["dine_in", "takeout", "delivery", "food_truck"]),
  body: z
    .string()
    .trim()
    .min(10, "Tell BigBackers a little more (at least 10 characters).")
    .max(2000, "Keep your review under 2,000 characters."),
});

type VisitType = "dine_in" | "takeout" | "delivery" | "food_truck";

const VISIT_TYPE_LABELS: Record<VisitType, string> = {
  dine_in: "Dine-In",
  takeout: "Takeout",
  delivery: "Delivery",
  food_truck: "Food Truck",
};

interface ReviewPhotoItem {
  id: string;
  storage_path: string;
}

interface ReviewItem {
  id: string;
  user_id: string;
  flavor_score: number;
  portion_score: number;
  value_score: number;
  vibe_score: number;
  overall_score: number;
  body: string | null;
  must_order_dish: string | null;
  visit_type: VisitType;
  created_at: string;
  profiles:
    | {
        username: string;
        display_name: string | null;
      }
    | Array<{
        username: string;
        display_name: string | null;
      }>
    | null;
  review_photos?: ReviewPhotoItem[] | null;
}

interface RestaurantReviewsSectionProps {
  restaurantId: string;
  restaurantSlug: string;
  restaurantName: string;
}

function buildReviewPhotoPath(
  userId: string,
  reviewId: string,
  fileName: string
): string {
  const ext = fileName.split(".").pop()?.toLowerCase() || "jpg";
  const uniqueId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : String(Math.random()).slice(2);
  return `${userId}/${reviewId}/${uniqueId}.${ext}`;
}

export function RestaurantReviewsSection({
  restaurantId,
  restaurantSlug,
  restaurantName,
}: RestaurantReviewsSectionProps) {
  const isLiveRestaurant =
    isSupabaseConfigured() && UUID_REGEX.test(restaurantId);

  const [user, setUser] = useState<User | null>(null);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loadingReviews, setLoadingReviews] = useState(isLiveRestaurant);
  const [showForm, setShowForm] = useState(false);

  const [flavor, setFlavor] = useState(9);
  const [portion, setPortion] = useState(8.5);
  const [value, setValue] = useState(8.5);
  const [vibe, setVibe] = useState(8.5);
  const [visitType, setVisitType] = useState<VisitType>("dine_in");
  const [mustOrderDish, setMustOrderDish] = useState("");
  const [body, setBody] = useState("");
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [hasExistingReview, setHasExistingReview] = useState(false);

  const fetchReviews = useCallback(
    async (currentUserId: string | null) => {
      if (!isLiveRestaurant) {
        setLoadingReviews(false);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { data, error } = await supabase
        .from("reviews")
        .select(
          `
          id,
          user_id,
          flavor_score,
          portion_score,
          value_score,
          vibe_score,
          overall_score,
          body,
          must_order_dish,
          visit_type,
          created_at,
          profiles (
            username,
            display_name
          ),
          review_photos (
            id,
            storage_path
          )
        `
        )
        .eq("restaurant_id", restaurantId)
        .eq("status", "published")
        .order("created_at", { ascending: false });

      if (error) {
        // Fallback if review_photos migration hasn't been applied yet
        const fallback = await supabase
          .from("reviews")
          .select(
            `
            id,
            user_id,
            flavor_score,
            portion_score,
            value_score,
            vibe_score,
            overall_score,
            body,
            must_order_dish,
            visit_type,
            created_at,
            profiles (
              username,
              display_name
            )
          `
          )
          .eq("restaurant_id", restaurantId)
          .eq("status", "published")
          .order("created_at", { ascending: false });

        if (!fallback.error && fallback.data) {
          setReviews(fallback.data as unknown as ReviewItem[]);
        }
        setLoadingReviews(false);
        return;
      }

      if (data) {
        const list = data as unknown as ReviewItem[];
        setReviews(list);

        if (currentUserId) {
          const mine = list.find((r) => r.user_id === currentUserId);
          if (mine) {
            setHasExistingReview(true);
            setFlavor(Number(mine.flavor_score));
            setPortion(Number(mine.portion_score));
            setValue(Number(mine.value_score));
            setVibe(Number(mine.vibe_score));
            setVisitType(mine.visit_type);
            setMustOrderDish(mine.must_order_dish ?? "");
            setBody(mine.body ?? "");
          }
        }
      }
      setLoadingReviews(false);
    },
    [isLiveRestaurant, restaurantId]
  );

  useEffect(() => {
    if (!isSupabaseConfigured()) {
      return;
    }

    const supabase = createSupabaseBrowserClient();

    supabase.auth.getUser().then(({ data }) => {
      const uid = data.user?.id ?? null;
      setUser(data.user ?? null);
      void fetchReviews(uid);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const uid = session?.user?.id ?? null;
      setUser(session?.user ?? null);
      void fetchReviews(uid);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [fetchReviews]);

  const liveScore = calculateWeightedBigBackScore({
    flavor,
    portion,
    value,
    vibe,
  });
  const liveTier = getBigBackTier(liveScore);

  function getPhotoPublicUrl(storagePath: string): string {
    const supabase = createSupabaseBrowserClient();
    return supabase.storage.from("review-photos").getPublicUrl(storagePath).data
      .publicUrl;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!user || !isLiveRestaurant) {
      setErrorMessage("Please sign in to submit a BigBack Score.");
      return;
    }

    const parsed = reviewSchema.safeParse({
      flavor,
      portion,
      value,
      vibe,
      mustOrderDish,
      visitType,
      body,
    });

    if (!parsed.success) {
      setErrorMessage(
        parsed.error.issues[0]?.message ?? "Please check your review inputs."
      );
      return;
    }

    if (photoFile) {
      if (!ALLOWED_MIME_TYPES.has(photoFile.type)) {
        setErrorMessage("Please upload a JPEG, PNG, or WebP food photo.");
        return;
      }
      if (photoFile.size > MAX_PHOTO_BYTES) {
        setErrorMessage("Photo must be 5MB or smaller.");
        return;
      }
    }

    setSubmitting(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: savedReview, error } = await supabase
        .from("reviews")
        .upsert(
          {
            restaurant_id: restaurantId,
            user_id: user.id,
            flavor_score: parsed.data.flavor,
            portion_score: parsed.data.portion,
            value_score: parsed.data.value,
            vibe_score: parsed.data.vibe,
            must_order_dish: parsed.data.mustOrderDish || null,
            visit_type: parsed.data.visitType,
            body: parsed.data.body,
            status: "published",
          },
          { onConflict: "restaurant_id,user_id" }
        )
        .select("id")
        .single();

      if (error) throw error;

      if (photoFile && savedReview?.id) {
        const storagePath = buildReviewPhotoPath(
          user.id,
          savedReview.id,
          photoFile.name
        );

        const { error: uploadError } = await supabase.storage
          .from("review-photos")
          .upload(storagePath, photoFile, {
            contentType: photoFile.type,
            upsert: false,
          });

        if (uploadError) {
          throw new Error(
            `Review saved, but photo upload failed: ${uploadError.message}`
          );
        }

        const { error: photoRowError } = await supabase
          .from("review_photos")
          .insert({
            review_id: savedReview.id,
            user_id: user.id,
            storage_path: storagePath,
          });

        if (photoRowError) throw photoRowError;
      }

      setPhotoFile(null);
      setHasExistingReview(true);
      setShowForm(false);
      setSuccessMessage(
        `Your BigBack Score (${formatBigBackScore(liveScore)}/10) for ${restaurantName} is live!`
      );
      await fetchReviews(user.id);
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not save your review."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="rounded-2xl border border-white/10 bg-[#191919] p-6 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-widest text-[#FFC629]">
            POWERED BY BIGBACKERS
          </p>
          <h2 className="mt-2 text-2xl font-black text-white">
            COMMUNITY REVIEWS ({reviews.length})
          </h2>
        </div>

        {user ? (
          <button
            type="button"
            onClick={() => {
              setShowForm((prev) => !prev);
              setErrorMessage(null);
            }}
            className="rounded-lg bg-[#FFC629] px-5 py-3 text-xs font-black text-black transition hover:bg-white"
          >
            {showForm
              ? "CANCEL"
              : hasExistingReview
                ? "EDIT MY REVIEW"
                : "RATE THIS SPOT →"}
          </button>
        ) : (
          <Link
            href={`/login?next=${encodeURIComponent(`/restaurants/${restaurantSlug}`)}`}
            className="rounded-lg bg-[#FFC629] px-5 py-3 text-xs font-black text-black transition hover:bg-white"
          >
            SIGN IN TO RATE →
          </Link>
        )}
      </div>

      {successMessage && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-[#FFC629]/50 bg-[#FFC629]/10 px-4 py-3 text-sm font-semibold text-[#FFC629]"
        >
          {successMessage}
        </div>
      )}

      {/* Weighted Review Form */}
      {showForm && user && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 space-y-5 rounded-xl border border-[#FFC629]/30 bg-[#222222] p-5 md:p-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div>
              <p className="text-xs font-black tracking-widest text-[#FFC629]">
                YOUR LIVE BIGBACK SCORE
              </p>
              <p className="mt-1 text-xs text-[#A1A1AA]">{liveTier.label}</p>
            </div>
            <p className="text-4xl font-black tabular-nums text-[#FFC629]">
              {formatBigBackScore(liveScore)}
              <span className="text-lg text-[#A1A1AA]">/10</span>
            </p>
          </div>

          {errorMessage && (
            <div
              role="alert"
              className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
            >
              {errorMessage}
            </div>
          )}

          {/* 4 Weighted Sliders */}
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                label: "FLAVOR & EXECUTION (45%)",
                val: flavor,
                setter: setFlavor,
              },
              {
                label: "BIGBACK FACTOR / PORTIONS (25%)",
                val: portion,
                setter: setPortion,
              },
              {
                label: "VALUE FOR MONEY (15%)",
                val: value,
                setter: setValue,
              },
              {
                label: "VIBE & SERVICE (15%)",
                val: vibe,
                setter: setVibe,
              },
            ].map((criterion) => (
              <label
                key={criterion.label}
                className="block rounded-lg border border-white/10 bg-[#111111] p-3.5"
              >
                <div className="flex items-center justify-between text-xs font-black tracking-wider">
                  <span className="text-[#A1A1AA]">{criterion.label}</span>
                  <span className="tabular-nums text-[#FFC629]">
                    {criterion.val.toFixed(1)}
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={0.5}
                  value={criterion.val}
                  onChange={(event) =>
                    criterion.setter(Number(event.target.value))
                  }
                  className="mt-2.5 w-full accent-[#FFC629]"
                />
              </label>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
              VISIT TYPE
              <select
                value={visitType}
                onChange={(event) =>
                  setVisitType(event.target.value as VisitType)
                }
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm font-semibold text-white outline-none focus:border-[#FFC629]"
              >
                {Object.entries(VISIT_TYPE_LABELS).map(([key, label]) => (
                  <option key={key} value={key}>
                    {label}
                  </option>
                ))}
              </select>
            </label>

            <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
              MUST-ORDER DISH (OPTIONAL)
              <input
                type="text"
                value={mustOrderDish}
                onChange={(event) => setMustOrderDish(event.target.value)}
                placeholder="e.g. Double Smash Burger"
                maxLength={100}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
              />
            </label>
          </div>

          <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
            YOUR REVIEW
            <textarea
              value={body}
              onChange={(event) => setBody(event.target.value)}
              rows={4}
              required
              minLength={10}
              maxLength={2000}
              placeholder="What did you order? How was the flavor, portions, and vibe?"
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
            />
          </label>

          {/* Optional Food Photo Upload */}
          <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
            ADD A FOOD PHOTO (OPTIONAL · JPG/PNG/WEBP · MAX 5MB)
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) =>
                setPhotoFile(event.target.files?.[0] ?? null)
              }
              className="mt-1.5 block w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-2.5 text-xs text-[#A1A1AA] file:mr-4 file:rounded-md file:border-0 file:bg-[#FFC629] file:px-3 file:py-1.5 file:text-xs file:font-black file:text-black hover:file:bg-white"
            />
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-[#FFC629] py-4 text-sm font-black text-black transition hover:bg-white disabled:opacity-60"
          >
            {submitting
              ? "SAVING SCORE..."
              : hasExistingReview
                ? "UPDATE BIGBACK SCORE"
                : "POST BIGBACK SCORE"}
          </button>
        </form>
      )}

      {/* Published Reviews List */}
      <div className="mt-6 space-y-4">
        {loadingReviews ? (
          <div className="h-28 animate-pulse rounded-xl bg-[#222222]" />
        ) : reviews.length === 0 ? (
          <p className="text-sm text-[#A1A1AA]">
            No BigBacker reviews yet. Be the first to rate {restaurantName}!
          </p>
        ) : (
          reviews.map((review) => {
            const profile = Array.isArray(review.profiles)
              ? review.profiles[0]
              : review.profiles;
            const author =
              profile?.display_name || profile?.username || "BigBacker";
            const photos = review.review_photos ?? [];

            return (
              <article
                key={review.id}
                className="rounded-xl border border-white/10 bg-[#222222] p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    {profile?.username ? (
                      <Link
                        href={`/u/${profile.username}`}
                        className="text-sm font-black text-white transition hover:text-[#FFC629]"
                      >
                        {author}
                      </Link>
                    ) : (
                      <p className="text-sm font-black text-white">{author}</p>
                    )}
                    <p className="text-xs text-[#A1A1AA]">
                      {VISIT_TYPE_LABELS[review.visit_type]}
                    </p>
                  </div>

                  <span className="rounded-lg bg-[#111111] px-3 py-1.5 text-lg font-black tabular-nums text-[#FFC629]">
                    {formatBigBackScore(review.overall_score)}/10
                  </span>
                </div>

                {review.body && (
                  <p className="mt-3 text-sm leading-relaxed text-white/90">
                    {review.body}
                  </p>
                )}

                {photos.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-3">
                    {photos.map((photo) => (
                      <div
                        key={photo.id}
                        className="relative h-28 w-28 overflow-hidden rounded-lg border border-white/10"
                      >
                        <Image
                          src={getPhotoPublicUrl(photo.storage_path)}
                          alt={`${restaurantName} review photo by ${author}`}
                          fill
                          sizes="112px"
                          className="object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {review.must_order_dish && (
                  <p className="mt-3 text-xs font-bold text-[#FFC629]">
                    MUST ORDER: {review.must_order_dish}
                  </p>
                )}

                <div className="mt-4 flex flex-wrap gap-3 border-t border-white/10 pt-3 text-[11px] font-bold text-[#A1A1AA]">
                  <span>FLAVOR {Number(review.flavor_score).toFixed(1)}</span>
                  <span>
                    BIGBACK {Number(review.portion_score).toFixed(1)}
                  </span>
                  <span>VALUE {Number(review.value_score).toFixed(1)}</span>
                  <span>VIBE {Number(review.vibe_score).toFixed(1)}</span>
                </div>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
}
