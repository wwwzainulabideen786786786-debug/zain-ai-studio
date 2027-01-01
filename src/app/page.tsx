"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  BarChart3,
  CalendarClock,
  Clapperboard,
  FileText,
  FolderKanban,
  Hash,
  Lightbulb,
  Plus,
} from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import { DEMO_ANALYTICS_DATA } from "@/data/demoAnalytics";
import {
  cn,
  formatCompactNumber,
  formatDateTime,
  formatRelativeDate,
  isRtlLanguage,
} from "@/lib/utils";
import {
  Badge,
  LanguageBadge,
  PlatformBadge,
  ProjectStatusBadge,
  QueueStatusBadge,
} from "@/components/ui/Badge";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/States";
import { Button } from "@/components/ui/Button";

export default function OverviewPage() {
  const router = useRouter();
  const { state, hydrated, setActiveProjectId } = useStudio();
  const demo7d = DEMO_ANALYTICS_DATA["7d"];

  if (!hydrated) {
    return <LoadingState label="Restoring your local studio workspace…" rows={3} />;
  }

  const savedIdeasCount = state.ideas.filter((i) => i.saved).length;
  const scriptedCount = state.projects.filter((p) => Boolean(p.script)).length;
  const queuedCount = state.queue.length;
  const recentProjects = state.projects.slice(0, 4);
  const upcomingQueue = state.queue.slice(0, 3);

  const quickTools = [
    {
      href: "/ideas",
      title: "Generate Ideas",
      desc: "Niche & language hooks (local templates)",
      icon: Lightbulb,
    },
    {
      href: "/scripts",
      title: "Write Script",
      desc: "English, Urdu (RTL) & Roman Urdu",
      icon: FileText,
    },
    {
      href: "/storyboard",
      title: "Build Storyboard",
      desc: "Visual prompts, camera cues & narration",
      icon: Clapperboard,
    },
    {
      href: "/captions",
      title: "Captions & Tags",
      desc: "Descriptions, SRT cues & hashtag tiers",
      icon: Hash,
    },
  ];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${state.preferences.creatorName || "Creator"}`}
        description="Plan, script, storyboard, and demo-schedule YouTube Shorts and TikTok videos directly from your phone or desktop."
        badge={<Badge tone="amber">Local MVP · No API Keys</Badge>}
        actions={
          <Link href="/scripts">
            <Button variant="primary">
              <Plus className="h-4 w-4" />
              New Script
            </Button>
          </Link>
        }
      />

      <DemoBanner
        title="Honest Demo Mode"
        description="Project counts, ideas, and queue entries are real records saved in your browser's localStorage. Generators use local rule-based templates (not a paid LLM API), and analytics figures below are sample demo data."
      />

      {/* Metrics Strip */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Studio metrics">
        <div className="studio-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Video Projects</span>
            <FolderKanban className="h-4 w-4 text-teal-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
            {state.projects.length}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {scriptedCount} with script · localStorage
          </p>
        </div>

        <div className="studio-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Saved Ideas</span>
            <Lightbulb className="h-4 w-4 text-sky-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
            {savedIdeasCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-500">
            {state.ideas.length} total in bank
          </p>
        </div>

        <div className="studio-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Queue (Demo)</span>
            <CalendarClock className="h-4 w-4 text-amber-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
            {queuedCount}
          </p>
          <p className="mt-1 text-[11px] text-amber-300/80">
            Simulated local slots
          </p>
        </div>

        <div className="studio-card rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">7d Views</span>
            <BarChart3 className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="font-display mt-2 text-2xl font-semibold text-white sm:text-3xl">
            {formatCompactNumber(demo7d.summary.totalViews)}
          </p>
          <p className="mt-1 text-[11px] text-amber-300/80">
            Demo dataset only
          </p>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="mt-6">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="font-display text-base font-semibold text-white">Studio Workflow</h2>
          <span className="text-[11px] text-slate-500">Tap any step to start</span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {quickTools.map((tool) => {
            const Icon = tool.icon;
            return (
              <Link
                key={tool.href}
                href={tool.href}
                className="studio-card group flex min-h-24 flex-col justify-between rounded-2xl p-4 transition-colors hover:border-teal-400/35 hover:bg-[#161f2a]"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.06] text-teal-400 transition-colors group-hover:bg-teal-500/15">
                    <Icon className="h-4 w-4" />
                  </div>
                  <ArrowRight className="h-4 w-4 text-slate-600 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-300" />
                </div>
                <div className="mt-3">
                  <p className="text-sm font-semibold text-white">{tool.title}</p>
                  <p className="mt-0.5 text-xs text-slate-400">{tool.desc}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Recent Projects & Demo Queue */}
      <div className="mt-6 grid gap-6 lg:grid-cols-5">
        <section className="lg:col-span-3">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Recent Projects</h2>
            <Link href="/projects" className="text-xs font-medium text-teal-400 hover:text-teal-300">
              View library →
            </Link>
          </div>
          {recentProjects.length === 0 ? (
            <EmptyState
              icon={FolderKanban}
              title="No projects yet"
              description="Generate a content idea or write a script to create your first saved project."
              actionLabel="Go to Script Generator"
              onAction={() => {
                router.push("/scripts");
              }}
            />
          ) : (
            <div className="space-y-3">
              {recentProjects.map((project) => (
                <div
                  key={project.id}
                  className="studio-card flex flex-col gap-3 rounded-2xl p-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-2">
                    <p
                      dir={isRtlLanguage(project.language) ? "rtl" : "ltr"}
                      className={cn(
                        "truncate text-sm font-semibold text-white",
                        isRtlLanguage(project.language) && "font-urdu text-right"
                      )}
                    >
                      {project.title}
                    </p>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ProjectStatusBadge status={project.status} />
                      <LanguageBadge language={project.language} />
                      <PlatformBadge platform={project.platform} />
                      <span className="text-[11px] text-slate-500">
                        {project.scenes.length} scenes · {formatRelativeDate(project.updatedAt)}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Link
                      href="/storyboard"
                      onClick={() => setActiveProjectId(project.id)}
                    >
                      <Button size="sm" variant="secondary">
                        Storyboard
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-white">Upcoming Queue</h2>
            <Link href="/queue" className="text-xs font-medium text-amber-300 hover:text-amber-200">
              Manage queue →
            </Link>
          </div>
          {upcomingQueue.length === 0 ? (
            <EmptyState
              icon={CalendarClock}
              title="Queue is empty"
              description="Schedule any project in the demo queue to plan your Shorts and TikTok cadence."
            />
          ) : (
            <div className="studio-card divide-y divide-white/[0.06] rounded-2xl">
              {upcomingQueue.map((item) => (
                <div key={item.id} className="space-y-2 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-sm font-medium text-slate-100 line-clamp-1">
                      {item.projectTitle}
                    </p>
                    <QueueStatusBadge status={item.status} />
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400">
                    <PlatformBadge platform={item.platform} />
                    <span>{formatDateTime(item.scheduledFor)}</span>
                  </div>
                </div>
              ))}
              <div className="p-3 text-center text-[11px] text-slate-500">
                Demo schedule only — no live YouTube or TikTok uploads configured.
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
