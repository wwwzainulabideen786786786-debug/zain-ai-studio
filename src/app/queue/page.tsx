"use client";

import React, { useEffect, useMemo, useState } from "react";
import { CalendarClock, CheckCircle2, Plus, Trash2 } from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import type { QueueStatus, SinglePlatform } from "@/types/studio";
import { formatDateTime, toLocalDateTimeInput } from "@/lib/utils";
import {
  Badge,
  LanguageBadge,
  PlatformBadge,
  QueueStatusBadge,
} from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/ui/States";

export default function QueuePage() {
  const {
    state,
    hydrated,
    addQueueItem,
    updateQueueStatus,
    deleteQueueItem,
    pushToast,
  } = useStudio();

  const [projectId, setProjectId] = useState<string>("");
  const [platform, setPlatform] = useState<SinglePlatform>("youtube-shorts");
  const [scheduledFor, setScheduledFor] = useState<string>("");
  const [privacy, setPrivacy] = useState<"private" | "unlisted" | "public-demo">("private");
  const [notes, setNotes] = useState("");
  const [filterStatus, setFilterStatus] = useState<"all" | QueueStatus>("all");
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const next = new Date(Date.now() + 24 * 3600_000);
      next.setMinutes(0, 0, 0);
      setScheduledFor(toLocalDateTimeInput(next));
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const filteredQueue = useMemo(() => {
    return state.queue
      .filter((item) => (filterStatus === "all" ? true : item.status === filterStatus))
      .sort((a, b) => new Date(a.scheduledFor).getTime() - new Date(b.scheduledFor).getTime());
  }, [state.queue, filterStatus]);

  if (!hydrated) {
    return <LoadingState label="Loading demo publishing queue…" rows={2} />;
  }

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const targetProject =
      state.projects.find((p) => p.id === (projectId || state.projects[0]?.id)) ?? null;
    if (!targetProject) {
      setFormError("Create at least one Video Project before adding a demo schedule slot.");
      return;
    }
    if (!scheduledFor) {
      setFormError("Choose a valid date and time for this demo slot.");
      return;
    }
    setFormError(null);
    addQueueItem({
      projectId: targetProject.id,
      projectTitle: targetProject.title,
      platform,
      language: targetProject.language,
      scheduledFor,
      privacy,
      status: "scheduled-demo",
      notes: notes.trim() || "Demo schedule entry — manual upload required until APIs are connected.",
    });
    setNotes("");
    pushToast({
      title: "Saved demo schedule slot",
      description: "Stored locally. No video was uploaded to YouTube or TikTok.",
      tone: "warning",
    });
  };

  return (
    <div>
      <PageHeader
        title="Publishing Queue"
        description="Organize your Shorts and TikTok release calendar with simulated local schedule slots."
        badge={<Badge tone="amber">Demo Scheduler Only</Badge>}
      />

      <DemoBanner
        title="No Live Publishing"
        description="YouTube Data API and TikTok Content Posting API are not connected in this zero-budget MVP. Scheduling items only saves local planning slots in your browser — it never posts publicly."
      />

      {/* Schedule Form */}
      <form onSubmit={handleSchedule} className="studio-card mb-6 space-y-4 rounded-2xl p-4 sm:p-5">
        <div className="flex items-center gap-2 text-sm font-semibold text-white">
          <Plus className="h-4 w-4 text-teal-400" />
          <span>Add Demo Schedule Slot</span>
        </div>

        {formError && <ErrorState message={formError} />}

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1.5 text-xs font-medium text-slate-300 lg:col-span-2">
            <span>Project</span>
            <select
              value={projectId || state.projects[0]?.id || ""}
              onChange={(e) => setProjectId(e.target.value)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              {state.projects.length === 0 ? (
                <option value="" className="bg-[#10151c]">No projects available</option>
              ) : (
                state.projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#10151c]">
                    {p.title}
                  </option>
                ))
              )}
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Target Platform</span>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as SinglePlatform)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              <option value="youtube-shorts" className="bg-[#10151c]">YouTube Shorts</option>
              <option value="tiktok" className="bg-[#10151c]">TikTok</option>
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Planned Visibility</span>
            <select
              value={privacy}
              onChange={(e) =>
                setPrivacy(e.target.value as "private" | "unlisted" | "public-demo")
              }
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              <option value="private" className="bg-[#10151c]">Private (recommended)</option>
              <option value="unlisted" className="bg-[#10151c]">Unlisted</option>
              <option value="public-demo" className="bg-[#10151c]">Public (Demo label)</option>
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Date & Time</span>
            <input
              type="datetime-local"
              value={scheduledFor}
              onChange={(e) => setScheduledFor(e.target.value)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            />
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300 sm:col-span-1 lg:col-span-2">
            <span>Checklist / Notes</span>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Upload captions SRT, pick thumbnail frame"
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            />
          </label>

          <div className="flex items-end">
            <Button type="submit" variant="primary" className="w-full">
              <CalendarClock className="h-4 w-4" />
              Schedule (Demo)
            </Button>
          </div>
        </div>
      </form>

      {/* Filter Tabs */}
      <div className="mb-4 flex flex-wrap gap-2">
        {(
          [
            { id: "all", label: `All (${state.queue.length})` },
            {
              id: "draft",
              label: `Draft (${state.queue.filter((q) => q.status === "draft").length})`,
            },
            {
              id: "scheduled-demo",
              label: `Scheduled Demo (${state.queue.filter((q) => q.status === "scheduled-demo").length})`,
            },
            {
              id: "simulated-ready",
              label: `Simulated Ready (${state.queue.filter((q) => q.status === "simulated-ready").length})`,
            },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilterStatus(tab.id)}
            className={
              filterStatus === tab.id
                ? "min-h-9 rounded-lg border border-teal-400/25 bg-teal-500/15 px-3 text-xs font-medium text-teal-300"
                : "min-h-9 rounded-lg border border-white/10 bg-white/[0.04] px-3 text-xs font-medium text-slate-400 hover:text-white"
            }
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Queue List */}
      {filteredQueue.length === 0 ? (
        <EmptyState
          icon={CalendarClock}
          title="No queue items found"
          description="Schedule a project above to build your Shorts and TikTok demo posting calendar."
        />
      ) : (
        <div className="space-y-3">
          {filteredQueue.map((item) => (
            <article
              key={item.id}
              className="studio-card flex flex-col gap-4 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
            >
              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <QueueStatusBadge status={item.status} />
                  <PlatformBadge platform={item.platform} />
                  <LanguageBadge language={item.language} />
                  <Badge tone="neutral">{item.privacy}</Badge>
                </div>
                <h3 className="font-display text-base font-semibold text-white">
                  {item.projectTitle}
                </h3>
                <p className="text-xs text-slate-400">
                  Planned slot:{" "}
                  <span className="font-medium text-slate-200">
                    {formatDateTime(item.scheduledFor)}
                  </span>
                </p>
                {item.notes && <p className="text-xs text-slate-500">{item.notes}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {item.status !== "simulated-ready" && (
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => {
                      updateQueueStatus(item.id, "simulated-ready");
                      pushToast({
                        title: "Marked Simulated Ready",
                        description: "Reminder: no live API publish occurred.",
                        tone: "info",
                      });
                    }}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    Mark Ready
                  </Button>
                )}
                {item.status !== "draft" && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateQueueStatus(item.id, "draft")}
                  >
                    Move to Draft
                  </Button>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  aria-label="Remove queue item"
                  className="text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                  onClick={() => {
                    deleteQueueItem(item.id);
                    pushToast({ title: "Removed demo queue slot", tone: "info" });
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
