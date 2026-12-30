"use client";

import { useCallback, useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

const LOCAL_STORAGE_KEY = "kaibigbackeats:saved_restaurants";
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function readLocalSaved(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

function writeLocalSaved(ids: string[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota or private-mode errors.
  }
}

export function useSavedRestaurants() {
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      const local = readLocalSaved();
      if (!isSupabaseConfigured()) {
        if (active) setSavedIds(local);
        return;
      }

      const supabase = createSupabaseBrowserClient();
      const { data } = await supabase.auth.getUser();
      const uid = data.user?.id ?? null;
      if (!active) return;

      setUserId(uid);
      if (!uid) {
        setSavedIds(local);
        return;
      }

      const { data: savedRows, error } = await supabase
        .from("saved_restaurants")
        .select("restaurant_id")
        .eq("user_id", uid);

      if (active && !error && savedRows) {
        setSavedIds(savedRows.map((row) => row.restaurant_id as string));
      }
    }

    void loadInitial();

    if (!isSupabaseConfigured()) {
      return () => {
        active = false;
      };
    }

    const supabase = createSupabaseBrowserClient();
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      const uid = session?.user?.id ?? null;
      if (!active) return;

      setUserId(uid);
      if (!uid) {
        setSavedIds(readLocalSaved());
        return;
      }

      const { data: savedRows, error } = await supabase
        .from("saved_restaurants")
        .select("restaurant_id")
        .eq("user_id", uid);

      if (active && !error && savedRows) {
        setSavedIds(savedRows.map((row) => row.restaurant_id as string));
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const toggleSaved = useCallback(
    (restaurantId: string) => {
      const alreadySaved = savedIds.includes(restaurantId);
      const next = alreadySaved
        ? savedIds.filter((item) => item !== restaurantId)
        : [...savedIds, restaurantId];

      setSavedIds(next);

      if (!userId || !isSupabaseConfigured() || !UUID_REGEX.test(restaurantId)) {
        writeLocalSaved(next);
        return;
      }

      const supabase = createSupabaseBrowserClient();

      if (alreadySaved) {
        void supabase
          .from("saved_restaurants")
          .delete()
          .eq("user_id", userId)
          .eq("restaurant_id", restaurantId);
      } else {
        void supabase.from("saved_restaurants").insert({
          user_id: userId,
          restaurant_id: restaurantId,
        });
      }
    },
    [savedIds, userId]
  );

  return { savedIds, toggleSaved };
}
