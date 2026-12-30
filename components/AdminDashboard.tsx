"use client";

import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { EditorialTag } from "@/data/restaurants";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  extractYouTubeVideoId,
  getYouTubeThumbnailUrl,
} from "@/lib/youtube";

type AdminTab = "submissions" | "restaurants" | "videos" | "cities";

interface SubmissionRow {
  id: string;
  submitted_by: string;
  city_id: string;
  name: string;
  address: string | null;
  neighborhood: string | null;
  category_suggestion: string | null;
  cuisine: string | null;
  price_tier: number | null;
  pitch: string | null;
  must_order_dish: string | null;
  reference_url: string | null;
  status: "pending" | "approved" | "rejected" | "merged";
  created_at: string;
}

interface AdminRestaurantRow {
  id: string;
  city_id: string;
  slug: string;
  name: string;
  neighborhood: string | null;
  cuisine: string | null;
  price_tier: number;
  kai_score: number | null;
  kai_verdict: string | null;
  community_score: number | null;
  review_count: number;
  editorial_tag: EditorialTag | null;
  must_order_dishes: string[];
  status: "draft" | "published" | "archived";
}

interface AdminVideoRow {
  id: string;
  youtube_video_id: string;
  title: string;
  video_type: "long_form" | "short";
  duration_seconds: number | null;
  created_at: string;
}

interface AdminCityRow {
  id: string;
  slug: string;
  name: string;
  state_code: string;
  is_active: boolean;
  launch_order: number;
}

interface CategoryItem {
  id: string;
  slug: string;
  name: string;
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function AdminDashboard() {
  const configured = isSupabaseConfigured();
  const [authReady, setAuthReady] = useState(!configured);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<string | null>(null);

  const [tab, setTab] = useState<AdminTab>("submissions");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [restaurants, setRestaurants] = useState<AdminRestaurantRow[]>([]);
  const [videos, setVideos] = useState<AdminVideoRow[]>([]);
  const [cities, setCities] = useState<AdminCityRow[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  // Restaurant edit state
  const [editingRestaurant, setEditingRestaurant] =
    useState<AdminRestaurantRow | null>(null);
  const [editKaiScore, setEditKaiScore] = useState("");
  const [editVerdict, setEditVerdict] = useState("");
  const [editTag, setEditTag] = useState<string>("");
  const [editStatus, setEditStatus] = useState<"published" | "draft" | "archived">("published");
  const [editNeighborhood, setEditNeighborhood] = useState("");
  const [editDishes, setEditDishes] = useState("");

  // New YouTube video form state
  const [videoUrlInput, setVideoUrlInput] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoType, setVideoType] = useState<"long_form" | "short">("long_form");
  const [videoRestaurantId, setVideoRestaurantId] = useState("");
  const [videoTimestamp, setVideoTimestamp] = useState("0");

  // New City form state
  const [newCityName, setNewCityName] = useState("");
  const [newCityState, setNewCityState] = useState("");
  const [newCityLat, setNewCityLat] = useState("");
  const [newCityLng, setNewCityLng] = useState("");

  const loadAllData = useCallback(async () => {
    if (!configured) return;
    const supabase = createSupabaseBrowserClient();

    const [subRes, restRes, vidRes, cityRes, catRes] = await Promise.all([
      supabase
        .from("restaurant_submissions")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("restaurants")
        .select(
          "id, city_id, slug, name, neighborhood, cuisine, price_tier, kai_score, kai_verdict, community_score, review_count, editorial_tag, must_order_dishes, status"
        )
        .order("name", { ascending: true }),
      supabase
        .from("youtube_videos")
        .select("id, youtube_video_id, title, video_type, duration_seconds, created_at")
        .order("created_at", { ascending: false }),
      supabase
        .from("cities")
        .select("id, slug, name, state_code, is_active, launch_order")
        .order("launch_order", { ascending: true }),
      supabase
        .from("categories")
        .select("id, slug, name")
        .order("sort_order", { ascending: true }),
    ]);

    if (subRes.data) setSubmissions(subRes.data as SubmissionRow[]);
    if (restRes.data) setRestaurants(restRes.data as AdminRestaurantRow[]);
    if (vidRes.data) setVideos(vidRes.data as AdminVideoRow[]);
    if (cityRes.data) setCities(cityRes.data as AdminCityRow[]);
    if (catRes.data) setCategories(catRes.data as CategoryItem[]);
  }, [configured]);

  useEffect(() => {
    if (!configured) return;

    let active = true;
    const supabase = createSupabaseBrowserClient();

    async function checkAccess() {
      const { data } = await supabase.auth.getUser();
      const currentUser = data.user ?? null;
      if (!active) return;

      setUser(currentUser);
      if (!currentUser) {
        setAuthReady(true);
        return;
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", currentUser.id)
        .maybeSingle();

      if (!active) return;
      const userRole = (profile?.role as string | undefined) ?? "user";
      setRole(userRole);
      setAuthReady(true);

      if (userRole === "admin" || userRole === "moderator") {
        await loadAllData();
      }
    }

    void checkAccess();

    return () => {
      active = false;
    };
  }, [configured, loadAllData]);

  function openEditModal(r: AdminRestaurantRow) {
    setEditingRestaurant(r);
    setEditKaiScore(r.kai_score !== null ? String(r.kai_score) : "");
    setEditVerdict(r.kai_verdict ?? "");
    setEditTag(r.editorial_tag ?? "");
    setEditStatus(r.status);
    setEditNeighborhood(r.neighborhood ?? "");
    setEditDishes((r.must_order_dishes ?? []).join(", "));
    setErrorMessage(null);
    setStatusMessage(null);
  }

  async function handleSaveRestaurant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingRestaurant) return;

    setBusyId(editingRestaurant.id);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const parsedScore =
        editKaiScore.trim() === "" ? null : Number(editKaiScore);

      if (
        parsedScore !== null &&
        (Number.isNaN(parsedScore) || parsedScore < 0 || parsedScore > 10)
      ) {
        throw new Error("Kai's Score must be between 0.0 and 10.0.");
      }

      const dishesArray = editDishes
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);

      const { error } = await supabase
        .from("restaurants")
        .update({
          kai_score: parsedScore,
          kai_verdict: editVerdict.trim() || null,
          editorial_tag: editTag || null,
          status: editStatus,
          neighborhood: editNeighborhood.trim() || null,
          must_order_dishes: dishesArray,
        })
        .eq("id", editingRestaurant.id);

      if (error) throw error;

      setStatusMessage(`Updated ${editingRestaurant.name}.`);
      setEditingRestaurant(null);
      await loadAllData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to update restaurant."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleApproveSubmission(sub: SubmissionRow) {
    if (!user) return;
    setBusyId(sub.id);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const baseSlug = slugify(sub.name) || `spot-${sub.id.slice(0, 6)}`;
      const uniqueSlug = `${baseSlug}-${sub.id.slice(0, 4)}`;

      const { data: created, error: insertError } = await supabase
        .from("restaurants")
        .insert({
          city_id: sub.city_id,
          slug: uniqueSlug,
          name: sub.name,
          description:
            sub.pitch ?? "Community-discovered hidden gem on KaiBigBackEats.",
          cuisine: sub.cuisine ?? "Local Eats",
          price_tier: sub.price_tier ?? 2,
          address_line1: sub.address,
          neighborhood: sub.neighborhood,
          must_order_dishes: sub.must_order_dish ? [sub.must_order_dish] : [],
          editorial_tag: "COMMUNITY PICK",
          status: "published",
          submitted_by: sub.submitted_by,
        })
        .select("id")
        .single();

      if (insertError) throw insertError;

      // Link suggested category if it matches one of our categories
      if (sub.category_suggestion && created?.id) {
        const matchedCat = categories.find(
          (c) =>
            c.name.toLowerCase() === sub.category_suggestion?.toLowerCase() ||
            c.slug === slugify(sub.category_suggestion ?? "")
        );
        if (matchedCat) {
          await supabase.from("restaurant_categories").insert({
            restaurant_id: created.id,
            category_id: matchedCat.id,
          });
        }
      }

      const { error: updateError } = await supabase
        .from("restaurant_submissions")
        .update({
          status: "approved",
          reviewed_by: user.id,
          approved_restaurant_id: created?.id ?? null,
        })
        .eq("id", sub.id);

      if (updateError) throw updateError;

      setStatusMessage(
        `Approved & published "${sub.name}" to the live directory!`
      );
      await loadAllData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to approve submission."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleRejectSubmission(sub: SubmissionRow) {
    if (!user) return;
    setBusyId(sub.id);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("restaurant_submissions")
        .update({
          status: "rejected",
          reviewed_by: user.id,
        })
        .eq("id", sub.id);

      if (error) throw error;

      setStatusMessage(`Marked "${sub.name}" as rejected.`);
      await loadAllData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Failed to reject submission."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddVideo(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const parsedId = extractYouTubeVideoId(videoUrlInput);
    if (!parsedId) {
      setErrorMessage(
        "Enter a valid YouTube URL (watch, shorts, youtu.be) or 11-character Video ID."
      );
      return;
    }

    setBusyId("add-video");
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: videoRow, error: videoError } = await supabase
        .from("youtube_videos")
        .upsert(
          {
            youtube_video_id: parsedId,
            title: videoTitle.trim(),
            thumbnail_url: getYouTubeThumbnailUrl(parsedId),
            video_type: videoType,
            published_at: new Date().toISOString(),
          },
          { onConflict: "youtube_video_id" }
        )
        .select("id")
        .single();

      if (videoError) throw videoError;

      if (videoRestaurantId && videoRow?.id) {
        const { error: linkError } = await supabase
          .from("restaurant_videos")
          .upsert(
            {
              restaurant_id: videoRestaurantId,
              video_id: videoRow.id,
              timestamp_seconds: Math.max(0, Number(videoTimestamp) || 0),
              is_primary: true,
            },
            { onConflict: "restaurant_id,video_id" }
          );
        if (linkError) throw linkError;
      }

      setVideoUrlInput("");
      setVideoTitle("");
      setVideoRestaurantId("");
      setVideoTimestamp("0");
      setStatusMessage("YouTube review added and linked!");
      await loadAllData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not add YouTube video."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleDeleteVideo(video: AdminVideoRow) {
    setBusyId(video.id);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("youtube_videos")
        .delete()
        .eq("id", video.id);
      if (error) throw error;

      setStatusMessage(`Removed video "${video.title}".`);
      await loadAllData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not delete video."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleToggleCity(city: AdminCityRow) {
    setBusyId(city.id);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase
        .from("cities")
        .update({ is_active: !city.is_active })
        .eq("id", city.id);
      if (error) throw error;

      setStatusMessage(
        `${city.name}, ${city.state_code} is now ${!city.is_active ? "ACTIVE" : "INACTIVE"}.`
      );
      await loadAllData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Only admins can manage cities."
      );
    } finally {
      setBusyId(null);
    }
  }

  async function handleAddCity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setStatusMessage(null);

    const lat = Number(newCityLat);
    const lng = Number(newCityLng);
    if (Number.isNaN(lat) || Number.isNaN(lng)) {
      setErrorMessage("Enter valid numeric latitude and longitude.");
      return;
    }

    setBusyId("add-city");
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.from("cities").insert({
        slug: slugify(newCityName),
        name: newCityName.trim(),
        state_code: newCityState.trim().toUpperCase(),
        center_location: `SRID=4326;POINT(${lng} ${lat})`,
        is_active: false,
        launch_order: cities.length + 1,
      });

      if (error) throw error;

      setNewCityName("");
      setNewCityState("");
      setNewCityLat("");
      setNewCityLng("");
      setStatusMessage("Expansion city added (inactive until you launch it).");
      await loadAllData();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Could not add city."
      );
    } finally {
      setBusyId(null);
    }
  }

  if (!authReady) {
    return (
      <section className="mx-auto max-w-6xl px-6 py-16 md:px-12">
        <div className="h-64 animate-pulse rounded-2xl bg-[#222222]" />
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-xl px-6 py-20 text-center">
        <p className="text-xs font-black tracking-widest text-[#FFC629]">
          ADMIN COMMAND CENTER
        </p>
        <h1 className="mt-3 text-4xl font-black text-white">SIGN IN REQUIRED</h1>
        <p className="mt-3 text-sm text-[#A1A1AA]">
          Sign in with an admin or moderator account to manage KaiBigBackEats.
        </p>
        <Link
          href="/login?next=%2Fadmin"
          className="mt-7 inline-block rounded-lg bg-[#FFC629] px-8 py-4 text-sm font-black text-black transition hover:bg-white"
        >
          SIGN IN →
        </Link>
      </section>
    );
  }

  if (role !== "admin" && role !== "moderator") {
    return (
      <section className="mx-auto max-w-2xl px-6 py-20">
        <div className="rounded-2xl border border-white/10 bg-[#222222] p-8">
          <p className="text-xs font-black tracking-widest text-[#FFC629]">
            ACCESS RESTRICTED
          </p>
          <h1 className="mt-2 text-3xl font-black text-white">
            ADMIN ROLE REQUIRED
          </h1>
          <p className="mt-3 text-sm text-[#A1A1AA]">
            You are signed in as{" "}
            <span className="font-bold text-white">{user.email}</span> (role:{" "}
            <code className="text-[#FFC629]">{role ?? "user"}</code>). To make
            yourself the site admin, run this one-line query in your Supabase
            SQL Editor:
          </p>
          <pre className="mt-5 overflow-x-auto rounded-lg border border-white/10 bg-[#111111] p-4 text-xs text-[#FFC629]">
            {`update public.profiles set role = 'admin' where id = '${user.id}';`}
          </pre>
          <p className="mt-4 text-xs text-[#A1A1AA]">
            Then refresh this page to unlock the full Admin Dashboard.
          </p>
        </div>
      </section>
    );
  }

  const pendingCount = submissions.filter((s) => s.status === "pending").length;
  const publishedCount = restaurants.filter(
    (r) => r.status === "published"
  ).length;
  const activeCitiesCount = cities.filter((c) => c.is_active).length;

  return (
    <section className="mx-auto max-w-7xl px-6 py-12 md:px-12">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-black tracking-widest text-[#FFC629]">
            KAIBIGBACKEATS · {role.toUpperCase()}
          </p>
          <h1 className="mt-2 text-4xl font-black text-white md:text-5xl">
            ADMIN DASHBOARD
          </h1>
        </div>
        <button
          type="button"
          onClick={() => void loadAllData()}
          className="rounded-lg border border-white/20 px-4 py-2.5 text-xs font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
        >
          REFRESH DATA
        </button>
      </div>

      {/* KPI Strip */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "PUBLISHED SPOTS", value: publishedCount },
          { label: "PENDING SUBMISSIONS", value: pendingCount },
          { label: "YOUTUBE REVIEWS", value: videos.length },
          { label: "ACTIVE CITIES", value: activeCitiesCount },
        ].map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-white/10 bg-[#222222] p-5"
          >
            <p className="text-xs font-black tracking-widest text-[#A1A1AA]">
              {kpi.label}
            </p>
            <p className="mt-2 text-4xl font-black tabular-nums text-[#FFC629]">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      {statusMessage && (
        <div
          role="status"
          className="mt-6 rounded-lg border border-[#FFC629]/50 bg-[#FFC629]/10 px-4 py-3 text-sm font-semibold text-[#FFC629]"
        >
          {statusMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mt-6 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {/* Tabs */}
      <div className="mt-8 flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {(
          [
            { id: "submissions", label: `SUBMISSIONS (${pendingCount})` },
            { id: "restaurants", label: `RESTAURANTS (${restaurants.length})` },
            { id: "videos", label: `YOUTUBE VIDEOS (${videos.length})` },
            { id: "cities", label: `CITIES (${cities.length})` },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setTab(item.id);
              setStatusMessage(null);
              setErrorMessage(null);
            }}
            className={`rounded-full px-5 py-2.5 text-xs font-black transition ${
              tab === item.id
                ? "bg-[#FFC629] text-black"
                : "border border-white/15 bg-[#222222] text-white hover:border-[#FFC629] hover:text-[#FFC629]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* TAB 1: SUBMISSIONS */}
      {tab === "submissions" && (
        <div className="mt-8 space-y-4">
          {submissions.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-[#222222] p-10 text-center text-sm text-[#A1A1AA]">
              No BigBacker submissions yet. Spots submitted at{" "}
              <Link href="/submit" className="font-bold text-[#FFC629]">
                /submit
              </Link>{" "}
              will appear here.
            </div>
          ) : (
            submissions.map((sub) => (
              <div
                key={sub.id}
                className="flex flex-col justify-between gap-4 rounded-xl border border-white/10 bg-[#222222] p-6 md:flex-row md:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase ${
                        sub.status === "pending"
                          ? "bg-[#FFC629] text-black"
                          : sub.status === "approved"
                            ? "bg-green-500/20 text-green-300"
                            : "bg-red-500/20 text-red-300"
                      }`}
                    >
                      {sub.status}
                    </span>
                    {sub.category_suggestion && (
                      <span className="text-xs font-bold text-[#FFC629]">
                        {sub.category_suggestion.toUpperCase()}
                      </span>
                    )}
                    {sub.neighborhood && (
                      <span className="text-xs text-[#A1A1AA]">
                        · {sub.neighborhood}
                      </span>
                    )}
                  </div>

                  <h3 className="text-xl font-black text-white">{sub.name}</h3>
                  {sub.pitch && (
                    <p className="max-w-2xl text-sm text-[#A1A1AA]">
                      {sub.pitch}
                    </p>
                  )}
                  {sub.must_order_dish && (
                    <p className="text-xs font-bold text-white">
                      Must-Order: {sub.must_order_dish}
                    </p>
                  )}
                </div>

                {sub.status === "pending" && (
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      disabled={busyId === sub.id}
                      onClick={() => void handleApproveSubmission(sub)}
                      className="rounded-lg bg-[#FFC629] px-5 py-3 text-xs font-black text-black transition hover:bg-white disabled:opacity-50"
                    >
                      APPROVE &amp; PUBLISH
                    </button>
                    <button
                      type="button"
                      disabled={busyId === sub.id}
                      onClick={() => void handleRejectSubmission(sub)}
                      className="rounded-lg border border-red-500/40 px-4 py-3 text-xs font-black text-red-300 transition hover:bg-red-500/20 disabled:opacity-50"
                    >
                      REJECT
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 2: RESTAURANTS & KAI'S SCORES */}
      {tab === "restaurants" && (
        <div className="mt-8 space-y-6">
          {editingRestaurant && (
            <form
              onSubmit={handleSaveRestaurant}
              className="space-y-4 rounded-2xl border border-[#FFC629] bg-[#222222] p-6"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-black text-white">
                  EDIT: {editingRestaurant.name}
                </h2>
                <button
                  type="button"
                  onClick={() => setEditingRestaurant(null)}
                  className="text-xs font-bold text-[#A1A1AA] hover:text-white"
                >
                  CANCEL ✕
                </button>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <label className="block text-xs font-black text-[#A1A1AA]">
                  KAI&apos;S SCORE (0–10)
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="10"
                    value={editKaiScore}
                    onChange={(e) => setEditKaiScore(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                  />
                </label>

                <label className="block text-xs font-black text-[#A1A1AA]">
                  EDITORIAL TAG
                  <select
                    value={editTag}
                    onChange={(e) => setEditTag(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                  >
                    <option value="">None</option>
                    <option value="KAI APPROVED">KAI APPROVED</option>
                    <option value="HIDDEN GEM">HIDDEN GEM</option>
                    <option value="BIGBACK PICK">BIGBACK PICK</option>
                    <option value="COMMUNITY PICK">COMMUNITY PICK</option>
                  </select>
                </label>

                <label className="block text-xs font-black text-[#A1A1AA]">
                  STATUS
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(
                        e.target.value as "published" | "draft" | "archived"
                      )
                    }
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                    <option value="archived">Archived</option>
                  </select>
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-xs font-black text-[#A1A1AA]">
                  NEIGHBORHOOD
                  <input
                    type="text"
                    value={editNeighborhood}
                    onChange={(e) => setEditNeighborhood(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                  />
                </label>

                <label className="block text-xs font-black text-[#A1A1AA]">
                  MUST-ORDER DISHES (COMMA SEPARATED)
                  <input
                    type="text"
                    value={editDishes}
                    onChange={(e) => setEditDishes(e.target.value)}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                  />
                </label>
              </div>

              <label className="block text-xs font-black text-[#A1A1AA]">
                KAI&apos;S VERDICT
                <textarea
                  rows={2}
                  value={editVerdict}
                  onChange={(e) => setEditVerdict(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                />
              </label>

              <button
                type="submit"
                disabled={busyId === editingRestaurant.id}
                className="rounded-lg bg-[#FFC629] px-6 py-3 text-xs font-black text-black transition hover:bg-white"
              >
                SAVE CHANGES
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-xl border border-white/10 bg-[#222222]">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-white/10 text-xs font-black tracking-wider text-[#A1A1AA]">
                <tr>
                  <th className="px-5 py-4">RESTAURANT</th>
                  <th className="px-5 py-4">KAI SCORE</th>
                  <th className="px-5 py-4">COMMUNITY</th>
                  <th className="px-5 py-4">TAG</th>
                  <th className="px-5 py-4">STATUS</th>
                  <th className="px-5 py-4 text-right">ACTION</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {restaurants.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-4">
                      <Link
                        href={`/restaurants/${r.slug}`}
                        className="font-black text-white hover:text-[#FFC629]"
                      >
                        {r.name}
                      </Link>
                      {r.neighborhood && (
                        <p className="text-xs text-[#A1A1AA]">
                          {r.neighborhood}
                        </p>
                      )}
                    </td>
                    <td className="px-5 py-4 font-black tabular-nums text-[#FFC629]">
                      {r.kai_score !== null ? `${Number(r.kai_score).toFixed(1)}/10` : "—"}
                    </td>
                    <td className="px-5 py-4 tabular-nums text-[#A1A1AA]">
                      {r.community_score !== null
                        ? `${Number(r.community_score).toFixed(1)} (${r.review_count})`
                        : `— (${r.review_count})`}
                    </td>
                    <td className="px-5 py-4 text-xs font-bold text-white">
                      {r.editorial_tag ?? "—"}
                    </td>
                    <td className="px-5 py-4 text-xs font-bold uppercase text-[#A1A1AA]">
                      {r.status}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => openEditModal(r)}
                        className="rounded-lg border border-white/20 px-3.5 py-2 text-xs font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
                      >
                        EDIT
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: YOUTUBE VIDEOS */}
      {tab === "videos" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <form
            onSubmit={handleAddVideo}
            className="space-y-4 rounded-2xl border border-white/10 bg-[#222222] p-6"
          >
            <h2 className="text-xl font-black text-white">
              ADD &amp; LINK YOUTUBE REVIEW
            </h2>

            <label className="block text-xs font-black text-[#A1A1AA]">
              YOUTUBE URL OR VIDEO ID *
              <input
                type="text"
                required
                value={videoUrlInput}
                onChange={(e) => setVideoUrlInput(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=... or 11-char ID"
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
              />
            </label>

            <label className="block text-xs font-black text-[#A1A1AA]">
              VIDEO TITLE *
              <input
                type="text"
                required
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                placeholder="e.g. Trying Omaha's Craziest Smash Burger!"
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
              />
            </label>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-black text-[#A1A1AA]">
                FORMAT
                <select
                  value={videoType}
                  onChange={(e) =>
                    setVideoType(e.target.value as "long_form" | "short")
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                >
                  <option value="long_form">Full Review</option>
                  <option value="short">YouTube Short</option>
                </select>
              </label>

              <label className="block text-xs font-black text-[#A1A1AA]">
                START TIMESTAMP (SECONDS)
                <input
                  type="number"
                  min={0}
                  value={videoTimestamp}
                  onChange={(e) => setVideoTimestamp(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                />
              </label>
            </div>

            <label className="block text-xs font-black text-[#A1A1AA]">
              LINK TO RESTAURANT (OPTIONAL)
              <select
                value={videoRestaurantId}
                onChange={(e) => setVideoRestaurantId(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
              >
                <option value="">None (Reviews Hub only)</option>
                {restaurants.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              disabled={busyId === "add-video"}
              className="w-full rounded-lg bg-[#FFC629] py-3.5 text-xs font-black text-black transition hover:bg-white disabled:opacity-50"
            >
              PUBLISH VIDEO REVIEW →
            </button>
          </form>

          <div className="space-y-3">
            <h2 className="text-xl font-black text-white">
              PUBLISHED VIDEOS ({videos.length})
            </h2>
            {videos.length === 0 ? (
              <p className="rounded-xl border border-white/10 bg-[#222222] p-6 text-sm text-[#A1A1AA]">
                No YouTube videos in Supabase yet. Add your first real review on
                the left!
              </p>
            ) : (
              videos.map((v) => (
                <div
                  key={v.id}
                  className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#222222] p-4"
                >
                  <div>
                    <p className="text-sm font-black text-white">{v.title}</p>
                    <p className="mt-1 text-xs text-[#A1A1AA]">
                      ID: {v.youtube_video_id} ·{" "}
                      {v.video_type === "short" ? "Short" : "Full Review"}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={busyId === v.id}
                    onClick={() => void handleDeleteVideo(v)}
                    className="rounded-lg border border-red-500/40 px-3 py-2 text-xs font-black text-red-300 hover:bg-red-500/20"
                  >
                    DELETE
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: CITIES (MULTI-CITY EXPANSION) */}
      {tab === "cities" && (
        <div className="mt-8 grid gap-8 lg:grid-cols-2">
          <div className="space-y-3">
            <h2 className="text-xl font-black text-white">LAUNCHED &amp; UPCOMING CITIES</h2>
            {cities.map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between rounded-xl border border-white/10 bg-[#222222] p-5"
              >
                <div>
                  <p className="text-lg font-black text-white">
                    {c.name}, {c.state_code}
                  </p>
                  <p className="text-xs text-[#A1A1AA]">slug: /{c.slug}</p>
                </div>
                <button
                  type="button"
                  disabled={busyId === c.id || role !== "admin"}
                  onClick={() => void handleToggleCity(c)}
                  className={`rounded-full px-4 py-2 text-xs font-black transition ${
                    c.is_active
                      ? "bg-[#FFC629] text-black"
                      : "border border-white/20 text-[#A1A1AA] hover:border-[#FFC629] hover:text-[#FFC629]"
                  }`}
                >
                  {c.is_active ? "ACTIVE" : "INACTIVE"}
                </button>
              </div>
            ))}
          </div>

          <form
            onSubmit={handleAddCity}
            className="space-y-4 rounded-2xl border border-white/10 bg-[#222222] p-6"
          >
            <h2 className="text-xl font-black text-white">
              ADD EXPANSION CITY
            </h2>
            <p className="text-xs text-[#A1A1AA]">
              New cities start inactive so you can seed spots before flipping
              them live.
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-black text-[#A1A1AA]">
                CITY NAME *
                <input
                  type="text"
                  required
                  value={newCityName}
                  onChange={(e) => setNewCityName(e.target.value)}
                  placeholder="e.g. Kansas City"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                />
              </label>

              <label className="block text-xs font-black text-[#A1A1AA]">
                STATE CODE *
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={newCityState}
                  onChange={(e) => setNewCityState(e.target.value)}
                  placeholder="MO"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm uppercase text-white outline-none focus:border-[#FFC629]"
                />
              </label>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-xs font-black text-[#A1A1AA]">
                CENTER LATITUDE *
                <input
                  type="text"
                  required
                  value={newCityLat}
                  onChange={(e) => setNewCityLat(e.target.value)}
                  placeholder="39.0997"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                />
              </label>

              <label className="block text-xs font-black text-[#A1A1AA]">
                CENTER LONGITUDE *
                <input
                  type="text"
                  required
                  value={newCityLng}
                  onChange={(e) => setNewCityLng(e.target.value)}
                  placeholder="-94.5786"
                  className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3 text-sm text-white outline-none focus:border-[#FFC629]"
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={busyId === "add-city" || role !== "admin"}
              className="w-full rounded-lg bg-[#FFC629] py-3.5 text-xs font-black text-black transition hover:bg-white disabled:opacity-50"
            >
              ADD EXPANSION CITY →
            </button>
          </form>
        </div>
      )}
    </section>
  );
}
