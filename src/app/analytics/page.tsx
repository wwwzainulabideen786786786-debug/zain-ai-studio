"use client";

import React, { useState } from "react";
import { BarChart3, Eye, Heart, Percent, Share2 } from "lucide-react";
import { DEMO_ANALYTICS_DATA, type AnalyticsRange } from "@/data/demoAnalytics";
import { formatCompactNumber } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/ui/States";
import {
  LanguageBarChart,
  PlatformPieChart,
  ViewsTrendChart,
} from "@/components/studio/AnalyticsCharts";

export default function AnalyticsPage() {
  const [range, setRange] = useState<AnalyticsRange>("7d");
  const [viewMode, setViewMode] = useState<"ready" | "loading" | "error" | "empty">("ready");

  const dataset = DEMO_ANALYTICS_DATA[range];

  const handleRangeChange = (next: AnalyticsRange) => {
    setRange(next);
    setViewMode("loading");
    window.setTimeout(() => setViewMode("ready"), 220);
  };

  return (
    <div>
      <PageHeader
        title="Analytics Dashboard"
        description="Preview retention, views, platform split, and language performance across YouTube Shorts and TikTok."
        badge={<Badge tone="amber">Demo Data — Not Live</Badge>}
        actions={
          <div className="flex flex-wrap items-center gap-1.5">
            {(["7d", "30d", "90d"] as const).map((opt) => (
              <Button
                key={opt}
                size="sm"
                variant={range === opt ? "primary" : "secondary"}
                onClick={() => handleRangeChange(opt)}
              >
                {opt}
              </Button>
            ))}
          </div>
        }
      />

      <DemoBanner
        title="Illustrative Demo Dataset"
        description="All charts, percentages, and video rankings below are synthetic sample figures for previewing the dashboard layout. Real metrics will require connecting YouTube Analytics and TikTok APIs."
      />

      {viewMode === "loading" && (
        <LoadingState label={`Loading ${range} demo dataset…`} rows={3} />
      )}

      {viewMode === "error" && (
        <ErrorState
          title="Demo state: API feed unavailable"
          message="Simulated error preview showing how Zain AI Studio handles an offline or rate-limited analytics request."
          onRetry={() => setViewMode("ready")}
          retryLabel="Reload Demo Data"
        />
      )}

      {viewMode === "empty" && (
        <EmptyState
          icon={BarChart3}
          title="No connected channel metrics yet"
          description="Simulated empty state. Connect YouTube or TikTok in a future backend release to populate live charts."
          actionLabel="Show Demo Dataset"
          onAction={() => setViewMode("ready")}
        />
      )}

      {viewMode === "ready" && (
        <div className="space-y-6">
          {/* KPI Summary */}
          <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            <div className="studio-card rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Views (Demo)</span>
                <Eye className="h-4 w-4 text-teal-400" />
              </div>
              <p className="font-display mt-2 text-2xl font-semibold text-white">
                {formatCompactNumber(dataset.summary.totalViews)}
              </p>
              <p className="mt-1 text-[11px] text-amber-300/80">{dataset.summary.deltaLabel}</p>
            </div>

            <div className="studio-card rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Avg Retention</span>
                <Percent className="h-4 w-4 text-amber-400" />
              </div>
              <p className="font-display mt-2 text-2xl font-semibold text-white">
                {dataset.summary.avgRetentionPct}%
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Demo estimate</p>
            </div>

            <div className="studio-card rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Likes (Demo)</span>
                <Heart className="h-4 w-4 text-rose-400" />
              </div>
              <p className="font-display mt-2 text-2xl font-semibold text-white">
                {formatCompactNumber(dataset.summary.totalLikes)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Sample engagement</p>
            </div>

            <div className="studio-card rounded-2xl p-4 sm:p-5">
              <div className="flex items-center justify-between text-xs text-slate-400">
                <span>Shares (Demo)</span>
                <Share2 className="h-4 w-4 text-sky-400" />
              </div>
              <p className="font-display mt-2 text-2xl font-semibold text-white">
                {formatCompactNumber(dataset.summary.totalShares)}
              </p>
              <p className="mt-1 text-[11px] text-slate-500">Sample shares</p>
            </div>
          </section>

          {/* Trend Chart */}
          <section className="studio-card rounded-2xl p-4 sm:p-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-semibold text-white">
                  Views Over Time
                </h2>
                <p className="text-xs text-slate-400">
                  TikTok vs YouTube Shorts ({range} sample)
                </p>
              </div>
              <Badge tone="amber">Demo Data</Badge>
            </div>
            <ViewsTrendChart data={dataset.trend} />
          </section>

          {/* Platform & Language Breakdown */}
          <div className="grid gap-6 lg:grid-cols-2">
            <section className="studio-card rounded-2xl p-4 sm:p-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-white">
                  Platform Split
                </h2>
                <Badge tone="amber">Demo Data</Badge>
              </div>
              <PlatformPieChart data={dataset.platformSplit} />
              <div className="mt-2 flex flex-wrap justify-center gap-4 text-xs text-slate-300">
                {dataset.platformSplit.map((item) => (
                  <span key={item.name} className="flex items-center gap-2">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: item.fill }}
                    />
                    {item.name}: {formatCompactNumber(item.value)}
                  </span>
                ))}
              </div>
            </section>

            <section className="studio-card rounded-2xl p-4 sm:p-6">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="font-display text-base font-semibold text-white">
                  Language Performance
                </h2>
                <Badge tone="amber">Demo Data</Badge>
              </div>
              <LanguageBarChart data={dataset.languageSplit} />
              <p className="mt-2 text-center text-xs text-slate-500">
                Sample comparison across Roman Urdu, English, and Urdu
              </p>
            </section>
          </div>

          {/* Top Sample Videos Table */}
          <section className="studio-card overflow-hidden rounded-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] p-4 sm:px-6">
              <h2 className="font-display text-base font-semibold text-white">
                Top Sample Videos
              </h2>
              <Badge tone="amber">Demo Dataset</Badge>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-sm">
                <thead className="border-b border-white/[0.06] bg-black/25 text-[11px] uppercase tracking-wider text-slate-400">
                  <tr>
                    <th className="px-5 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Platform</th>
                    <th className="px-4 py-3 font-medium">Language</th>
                    <th className="px-4 py-3 text-right font-medium">Views</th>
                    <th className="px-4 py-3 text-right font-medium">Avg Watch</th>
                    <th className="px-5 py-3 text-right font-medium">Likes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05] text-xs">
                  {dataset.topVideos.map((video) => (
                    <tr key={video.id} className="hover:bg-white/[0.02]">
                      <td className="px-5 py-3.5 font-medium text-white">{video.title}</td>
                      <td className="px-4 py-3.5 text-slate-300">{video.platform}</td>
                      <td className="px-4 py-3.5 text-slate-300">{video.language}</td>
                      <td className="px-4 py-3.5 text-right font-mono text-slate-100">
                        {formatCompactNumber(video.views)}
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono text-teal-300">
                        {video.avgWatchPct}%
                      </td>
                      <td className="px-5 py-3.5 text-right font-mono text-slate-300">
                        {formatCompactNumber(video.likes)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* UX State Preview Controls */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 text-xs text-slate-400">
            <span>Preview UI resilience states:</span>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="ghost" onClick={() => setViewMode("empty")}>
                Test Empty State
              </Button>
              <Button size="sm" variant="ghost" onClick={() => setViewMode("error")}>
                Test Error State
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
