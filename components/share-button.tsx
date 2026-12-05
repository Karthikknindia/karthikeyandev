"use client";

import { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface ShareButtonProps {
  title: string;
  text: string;
  path?: string;
  variant?: "default" | "compact";
  className?: string;
}

export function ShareButton({
  title,
  text,
  path,
  variant = "default",
  className,
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (typeof window === "undefined") return "";
    return path ? `${window.location.origin}${path}` : window.location.href;
  };

  const handleShare = async () => {
    const url = getShareUrl();
    if (typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return;
      } catch {
        // User cancelled or Web Share unsupported in context; fall back to clipboard.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard fallback ignored if blocked.
    }
  };

  return (
    <button
      type="button"
      onClick={handleShare}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-xl border border-black/10 dark:border-white/12 bg-white/80 dark:bg-white/5 text-zinc-800 dark:text-zinc-200 hover:bg-black/5 dark:hover:bg-white/10 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500",
        variant === "compact" ? "px-3 py-2 text-xs font-medium" : "px-4 py-2.5 text-sm font-medium",
        className
      )}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-500" />
          <span>Link Copied</span>
        </>
      ) : (
        <>
          {variant === "compact" ? (
            <Share2 className="h-3.5 w-3.5" />
          ) : (
            <Copy className="h-4 w-4" />
          )}
          <span>{variant === "compact" ? "Share" : "Copy / Share Link"}</span>
        </>
      )}
    </button>
  );
}
