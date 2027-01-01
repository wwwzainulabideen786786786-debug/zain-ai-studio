import React from "react";
import { cn } from "@/lib/utils";
import type { Language, Platform, ProjectStatus, QueueStatus } from "@/types/studio";

type BadgeTone = "neutral" | "teal" | "amber" | "rose" | "sky" | "emerald";

const TONE_MAP: Record<BadgeTone, string> = {
  neutral: "bg-white/[0.06] text-slate-300 border-white/10",
  teal: "bg-teal-500/12 text-teal-300 border-teal-400/20",
  amber: "bg-amber-500/12 text-amber-300 border-amber-400/25",
  rose: "bg-rose-500/12 text-rose-300 border-rose-400/25",
  sky: "bg-sky-500/12 text-sky-300 border-sky-400/25",
  emerald: "bg-emerald-500/12 text-emerald-300 border-emerald-400/25",
};

export function Badge({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-wide whitespace-nowrap",
        TONE_MAP[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

export function LanguageBadge({ language }: { language: Language }) {
  if (language === "ur") return <Badge tone="sky">Urdu (اردو)</Badge>;
  if (language === "roman-ur") return <Badge tone="teal">Roman Urdu</Badge>;
  return <Badge tone="neutral">English</Badge>;
}

export function PlatformBadge({ platform }: { platform: Platform }) {
  if (platform === "youtube-shorts") return <Badge tone="rose">YouTube Shorts</Badge>;
  if (platform === "tiktok") return <Badge tone="teal">TikTok</Badge>;
  return <Badge tone="neutral">Shorts + TikTok</Badge>;
}

export function ProjectStatusBadge({ status }: { status: ProjectStatus }) {
  switch (status) {
    case "idea":
      return <Badge tone="neutral">Idea</Badge>;
    case "scripted":
      return <Badge tone="sky">Scripted</Badge>;
    case "storyboarded":
      return <Badge tone="teal">Storyboarded</Badge>;
    case "ready":
      return <Badge tone="emerald">Ready (Local)</Badge>;
    case "queued-demo":
      return <Badge tone="amber">Queued (Demo)</Badge>;
  }
}

export function QueueStatusBadge({ status }: { status: QueueStatus }) {
  switch (status) {
    case "draft":
      return <Badge tone="neutral">Draft</Badge>;
    case "scheduled-demo":
      return <Badge tone="amber">Scheduled (Demo)</Badge>;
    case "simulated-ready":
      return <Badge tone="emerald">Simulated Ready</Badge>;
  }
}
