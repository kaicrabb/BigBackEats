"use client";

import { useState } from "react";

interface ShareButtonProps {
  title: string;
  text: string;
  className?: string;
}

export function ShareButton({ title, text, className }: ShareButtonProps) {
  const [status, setStatus] = useState<"idle" | "copied">("idle");

  async function handleShare() {
    const url = window.location.href;

    if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User canceled native share or browser blocked it; fall through to clipboard.
      }
    }

    try {
      await navigator.clipboard.writeText(url);
      setStatus("copied");
      window.setTimeout(() => setStatus("idle"), 2000);
    } catch {
      // Clipboard unavailable in restricted context.
    }
  }

  return (
    <button
      type="button"
      onClick={handleShare}
      className={
        className ??
        "rounded-lg border border-white/20 px-5 py-3 text-xs font-black tracking-wide text-white transition hover:border-[#FFC629] hover:text-[#FFC629]"
      }
    >
      {status === "copied" ? "LINK COPIED ✓" : "SHARE SPOT"}
    </button>
  );
}
