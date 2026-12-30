"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/env";

interface AuthFormProps {
  mode: "login" | "signup";
}

export function AuthForm({ mode }: AuthFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextParam = searchParams.get("next") ?? "/";
  const safeNext =
    nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/";

  const [authMethod, setAuthMethod] = useState<"password" | "magic_link">(
    "password"
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(
    searchParams.get("error") === "auth_callback_failed"
      ? "Authentication link expired or failed. Please try signing in again."
      : null
  );
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const configured = isSupabaseConfigured();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!configured) {
      setErrorMessage(
        "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local."
      );
      return;
    }

    setLoading(true);
    try {
      const supabase = createSupabaseBrowserClient();
      const callbackUrl = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
        safeNext
      )}`;

      if (authMethod === "magic_link") {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: {
            emailRedirectTo: callbackUrl,
          },
        });
        if (error) throw error;
        setSuccessMessage(
          "Check your inbox! We sent you a one-click BigBacker sign-in link."
        );
        return;
      }

      if (mode === "signup") {
        const cleanName = displayName.trim();
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: callbackUrl,
            data: cleanName
              ? {
                  full_name: cleanName,
                  username: cleanName
                    .toLowerCase()
                    .replace(/[^a-z0-9_]/g, ""),
                }
              : undefined,
          },
        });
        if (error) throw error;

        if (data.session) {
          router.push(safeNext);
          router.refresh();
        } else {
          setSuccessMessage(
            "Welcome to BigBackers! Check your email to confirm your account, then sign in."
          );
        }
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;

      router.push(safeNext);
      router.refresh();
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Something went wrong. Try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-white/10 bg-[#222222] p-7 md:p-8">
      <p className="text-xs font-black tracking-widest text-[#FFC629]">
        {mode === "signup" ? "JOIN THE COMMUNITY" : "WELCOME BACK, BIGBACKER"}
      </p>
      <h1 className="mt-2 text-3xl font-black text-white">
        {mode === "signup" ? "CREATE YOUR ACCOUNT" : "SIGN IN"}
      </h1>
      <p className="mt-2 text-sm text-[#A1A1AA]">
        {mode === "signup"
          ? "Save your favorite spots, drop official BigBack Scores, and submit hidden gems."
          : "Sign in to rate restaurants, save spots, and submit Omaha hidden gems."}
      </p>

      {/* Mode Switcher: Password vs Magic Link */}
      <div className="mt-6 grid grid-cols-2 gap-2 rounded-lg bg-[#111111] p-1">
        <button
          type="button"
          onClick={() => {
            setAuthMethod("password");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
          className={`rounded-md py-2 text-xs font-black transition ${
            authMethod === "password"
              ? "bg-[#FFC629] text-black"
              : "text-[#A1A1AA] hover:text-white"
          }`}
        >
          EMAIL &amp; PASSWORD
        </button>
        <button
          type="button"
          onClick={() => {
            setAuthMethod("magic_link");
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
          className={`rounded-md py-2 text-xs font-black transition ${
            authMethod === "magic_link"
              ? "bg-[#FFC629] text-black"
              : "text-[#A1A1AA] hover:text-white"
          }`}
        >
          MAGIC LINK
        </button>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
        >
          {errorMessage}
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          className="mt-5 rounded-lg border border-[#FFC629]/50 bg-[#FFC629]/10 px-4 py-3 text-sm text-[#FFC629]"
        >
          {successMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        {mode === "signup" && authMethod === "password" && (
          <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
            BIGBACKER NAME
            <input
              type="text"
              value={displayName}
              onChange={(event) => setDisplayName(event.target.value)}
              placeholder="e.g. OmahaFoodie"
              required
              minLength={2}
              maxLength={40}
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
            />
          </label>
        )}

        <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
          EMAIL ADDRESS
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
            required
            autoComplete="email"
            className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
          />
        </label>

        {authMethod === "password" && (
          <label className="block text-xs font-black tracking-wider text-[#A1A1AA]">
            PASSWORD
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Minimum 6 characters"
              required
              minLength={6}
              autoComplete={
                mode === "signup" ? "new-password" : "current-password"
              }
              className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#111111] px-4 py-3.5 text-sm font-normal text-white placeholder:text-[#A1A1AA] outline-none focus:border-[#FFC629]"
            />
          </label>
        )}

        <button
          type="submit"
          disabled={loading}
          className="mt-2 w-full rounded-lg bg-[#FFC629] py-4 text-sm font-black text-black transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading
            ? "WORKING..."
            : authMethod === "magic_link"
              ? "SEND MAGIC LINK →"
              : mode === "signup"
                ? "JOIN BIGBACKERS →"
                : "SIGN IN →"}
        </button>
      </form>

      <p className="mt-6 text-center text-sm text-[#A1A1AA]">
        {mode === "signup" ? (
          <>
            Already a BigBacker?{" "}
            <Link
              href={
                safeNext !== "/"
                  ? `/login?next=${encodeURIComponent(safeNext)}`
                  : "/login"
              }
              className="font-black text-[#FFC629] hover:underline"
            >
              Sign in
            </Link>
          </>
        ) : (
          <>
            New to KaiBigBackEats?{" "}
            <Link
              href={
                safeNext !== "/"
                  ? `/signup?next=${encodeURIComponent(safeNext)}`
                  : "/signup"
              }
              className="font-black text-[#FFC629] hover:underline"
            >
              Join BigBackers
            </Link>
          </>
        )}
      </p>
    </div>
  );
}
