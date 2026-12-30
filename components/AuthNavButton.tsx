"use client";

import type { User } from "@supabase/supabase-js";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface AuthNavButtonProps {
  onAction?: () => void;
  compact?: boolean;
}

export function AuthNavButton({ onAction, compact = false }: AuthNavButtonProps) {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [user, setUser] = useState<User | null>(null);
  const [username, setUsername] = useState<string | null>(null);
  const [isAdminOrMod, setIsAdminOrMod] = useState(false);
  const [ready, setReady] = useState(!configured);

  useEffect(() => {
    if (!configured) {
      return;
    }

    let active = true;
    const supabase = createSupabaseBrowserClient();

    async function loadProfile(uid: string | null) {
      if (!uid) {
        if (active) {
          setIsAdminOrMod(false);
          setUsername(null);
        }
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("role, username")
        .eq("id", uid)
        .maybeSingle();

      if (active) {
        const role = data?.role as string | undefined;
        setIsAdminOrMod(role === "admin" || role === "moderator");
        setUsername((data?.username as string | undefined) ?? null);
      }
    }

    supabase.auth.getUser().then(({ data }) => {
      if (!active) return;
      setUser(data.user ?? null);
      setReady(true);
      void loadProfile(data.user?.id ?? null);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      setReady(true);
      void loadProfile(session?.user?.id ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [configured]);

  async function handleSignOut() {
    if (!configured) return;
    const supabase = createSupabaseBrowserClient();
    await supabase.auth.signOut();
    setIsAdminOrMod(false);
    setUsername(null);
    onAction?.();
    router.refresh();
  }

  if (!ready) {
    return (
      <span className="inline-block h-9 w-20 animate-pulse rounded-full bg-[#222222]" />
    );
  }

  if (!user) {
    return (
      <Link
        href="/login"
        onClick={onAction}
        className={
          compact
            ? "block w-full rounded-full border border-white/20 px-5 py-3.5 text-center text-xs font-black tracking-wide text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
            : "rounded-full border border-white/20 px-4 py-2.5 text-xs font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
        }
      >
        SIGN IN
      </Link>
    );
  }

  const label =
    (user.user_metadata?.full_name as string | undefined) ||
    user.email?.split("@")[0] ||
    "BigBacker";

  return (
    <div className={compact ? "flex flex-col gap-2" : "flex items-center gap-2"}>
      {isAdminOrMod && (
        <Link
          href="/admin"
          onClick={onAction}
          className={
            compact
              ? "block w-full rounded-full bg-[#FFC629] px-4 py-2.5 text-center text-xs font-black text-black"
              : "rounded-full border border-[#FFC629] bg-[#FFC629]/15 px-3.5 py-2 text-xs font-black text-[#FFC629] transition hover:bg-[#FFC629] hover:text-black"
          }
        >
          ADMIN
        </Link>
      )}
      {username ? (
        <Link
          href={`/u/${username}`}
          onClick={onAction}
          className="rounded-full border border-white/15 bg-[#222222] px-3.5 py-2 text-center text-xs font-black text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
        >
          {label.toUpperCase()}
        </Link>
      ) : (
        <span className="rounded-full border border-white/15 bg-[#222222] px-3.5 py-2 text-center text-xs font-black text-white">
          {label.toUpperCase()}
        </span>
      )}
      <button
        type="button"
        onClick={handleSignOut}
        className="rounded-full border border-white/20 px-3.5 py-2 text-xs font-bold text-[#A1A1AA] transition hover:border-white hover:text-white"
      >
        SIGN OUT
      </button>
    </div>
  );
}
