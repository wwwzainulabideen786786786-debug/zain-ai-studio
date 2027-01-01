"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CalendarPlus,
  Clapperboard,
  Copy,
  Download,
  FolderKanban,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import { DURATION_OPTIONS, NICHE_OPTIONS } from "@/lib/generators";
import type {
  DurationSeconds,
  Language,
  Platform,
  ProjectStatus,
  SinglePlatform,
  VideoProject,
} from "@/types/studio";
import {
  cn,
  downloadTextFile,
  formatRelativeDate,
  isRtlLanguage,
  toLocalDateTimeInput,
} from "@/lib/utils";
import {
  Badge,
  LanguageBadge,
  PlatformBadge,
  ProjectStatusBadge,
} from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/States";

export default function ProjectsPage() {
  const router = useRouter();
  const {
    state,
    hydrated,
    createProject,
    updateProject,
    deleteProject,
    duplicateProject,
    setActiveProjectId,
    addQueueItem,
    exportWorkspaceJson,
    pushToast,
  } = useStudio();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | ProjectStatus>("all");
  const [langFilter, setLangFilter] = useState<"all" | Language>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newNiche, setNewNiche] = useState<string>(state.preferences.defaultNiche);
  const [newLang, setNewLang] = useState<Language>(state.preferences.defaultLanguage);
  const [newPlatform, setNewPlatform] = useState<Platform>(state.preferences.defaultPlatform);
  const [newDuration, setNewDuration] = useState<DurationSeconds>(30);
  const [selected, setSelected] = useState<VideoProject | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return state.projects.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (langFilter !== "all" && p.language !== langFilter) return false;
      if (q && !p.title.toLowerCase().includes(q) && !p.niche.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.projects, query, statusFilter, langFilter]);

  if (!hydrated) {
    return <LoadingState label="Loading project library…" rows={4} />;
  }

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) {
      pushToast({ title: "Enter a project title", tone: "warning" });
      return;
    }
    const created = createProject({
      title: newTitle.trim(),
      niche: newNiche,
      platform: newPlatform,
      language: newLang,
      status: "idea",
      durationSeconds: newDuration,
      notes: "",
    });
    setNewTitle("");
    setShowCreate(false);
    setSelected(created);
    pushToast({ title: "Project created in localStorage", tone: "success" });
  };

  const handleQueueProject = (project: VideoProject) => {
    const platform: SinglePlatform =
      project.platform === "tiktok" ? "tiktok" : "youtube-shorts";
    const tomorrow = new Date(Date.now() + 24 * 3600_000);
    tomorrow.setMinutes(0, 0, 0);
    addQueueItem({
      projectId: project.id,
      projectTitle: project.title,
      platform,
      language: project.language,
      scheduledFor: toLocalDateTimeInput(tomorrow),
      privacy: "private",
      status: "scheduled-demo",
      notes: "Added from Video Projects library (demo scheduler only).",
    });
    pushToast({
      title: "Added to Publishing Queue (Demo)",
      description: "No live upload was triggered.",
      tone: "info",
    });
    router.push("/queue");
  };

  const handleExport = () => {
    downloadTextFile(
      `zain-ai-studio-backup-${new Date().toISOString().slice(0, 10)}.json`,
      exportWorkspaceJson()
    );
    pushToast({ title: "Exported workspace JSON backup", tone: "success" });
  };

  const activeDetail = selected
    ? state.projects.find((p) => p.id === selected.id) ?? null
    : null;

  return (
    <div>
      <PageHeader
        title="Video Projects"
        description="Manage every saved Shorts and TikTok draft in your browser's persistent localStorage library."
        badge={<Badge tone="teal">{state.projects.length} Saved</Badge>}
        actions={
          <>
            <Button variant="secondary" size="sm" onClick={handleExport}>
              <Download className="h-3.5 w-3.5" />
              Export JSON
            </Button>
            <Button variant="primary" size="sm" onClick={() => setShowCreate((v) => !v)}>
              <Plus className="h-3.5 w-3.5" />
              New Project
            </Button>
          </>
        }
      />

      {/* Quick Create Form */}
      {showCreate && (
        <form onSubmit={handleCreate} className="studio-card mb-6 space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-white">Create Video Project</h2>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="rounded p-1 text-slate-400 hover:text-white"
              aria-label="Close new project form"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Project title…"
              className="studio-input min-h-11 rounded-lg px-3 text-sm sm:col-span-2"
            />
            <select
              value={newNiche}
              onChange={(e) => setNewNiche(e.target.value)}
              className="studio-input min-h-11 rounded-lg px-3 text-sm"
            >
              {NICHE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#10151c]">
                  {opt}
                </option>
              ))}
            </select>
            <select
              value={newLang}
              onChange={(e) => setNewLang(e.target.value as Language)}
              className="studio-input min-h-11 rounded-lg px-3 text-sm"
            >
              <option value="en" className="bg-[#10151c]">English</option>
              <option value="roman-ur" className="bg-[#10151c]">Roman Urdu</option>
              <option value="ur" className="bg-[#10151c]">Urdu (اردو)</option>
            </select>
            <select
              value={newPlatform}
              onChange={(e) => setNewPlatform(e.target.value as Platform)}
              className="studio-input min-h-11 rounded-lg px-3 text-sm"
            >
              <option value="both" className="bg-[#10151c]">Shorts + TikTok</option>
              <option value="youtube-shorts" className="bg-[#10151c]">YouTube Shorts</option>
              <option value="tiktok" className="bg-[#10151c]">TikTok</option>
            </select>
            <select
              value={newDuration}
              onChange={(e) => setNewDuration(Number(e.target.value) as DurationSeconds)}
              className="studio-input min-h-11 rounded-lg px-3 text-sm"
            >
              {DURATION_OPTIONS.map((sec) => (
                <option key={sec} value={sec} className="bg-[#10151c]">
                  {sec} seconds
                </option>
              ))}
            </select>
            <Button type="submit" variant="primary" className="sm:col-span-2">
              Create Project
            </Button>
          </div>
        </form>
      )}

      {/* Search & Filters */}
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects by title or niche…"
            className="studio-input min-h-11 w-full rounded-lg pl-9 pr-3 text-sm"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as "all" | ProjectStatus)}
          aria-label="Filter by status"
          className="studio-input min-h-11 rounded-lg px-3 text-sm"
        >
          <option value="all" className="bg-[#10151c]">All Statuses</option>
          <option value="idea" className="bg-[#10151c]">Idea</option>
          <option value="scripted" className="bg-[#10151c]">Scripted</option>
          <option value="storyboarded" className="bg-[#10151c]">Storyboarded</option>
          <option value="ready" className="bg-[#10151c]">Ready (Local)</option>
          <option value="queued-demo" className="bg-[#10151c]">Queued (Demo)</option>
        </select>
        <select
          value={langFilter}
          onChange={(e) => setLangFilter(e.target.value as "all" | Language)}
          aria-label="Filter by language"
          className="studio-input min-h-11 rounded-lg px-3 text-sm"
        >
          <option value="all" className="bg-[#10151c]">All Languages</option>
          <option value="en" className="bg-[#10151c]">English</option>
          <option value="roman-ur" className="bg-[#10151c]">Roman Urdu</option>
          <option value="ur" className="bg-[#10151c]">Urdu</option>
        </select>
      </div>

      {/* Grid + Inspector */}
      {filtered.length === 0 ? (
        <EmptyState
          icon={FolderKanban}
          title="No projects match your view"
          description="Create a new project or clear your search and filters to see saved drafts."
          actionLabel="Clear Filters"
          onAction={() => {
            setQuery("");
            setStatusFilter("all");
            setLangFilter("all");
          }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filtered.map((project) => {
            const rtl = isRtlLanguage(project.language);
            return (
              <article
                key={project.id}
                className="studio-card flex flex-col justify-between rounded-2xl p-5"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <ProjectStatusBadge status={project.status} />
                      <LanguageBadge language={project.language} />
                      <PlatformBadge platform={project.platform} />
                    </div>
                    <span className="text-[11px] text-slate-500">
                      {formatRelativeDate(project.updatedAt)}
                    </span>
                  </div>

                  <h3
                    dir={rtl ? "rtl" : "ltr"}
                    className={cn(
                      "font-display mt-3 text-base font-semibold text-white",
                      rtl && "font-urdu text-right"
                    )}
                  >
                    {project.title}
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {project.niche} · {project.durationSeconds}s · {project.scenes.length} scenes ·{" "}
                    {project.script ? "Script attached" : "No script"} ·{" "}
                    {project.captions ? "Captions saved" : "No captions"}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
                  <Button
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      setActiveProjectId(project.id);
                      router.push("/storyboard");
                    }}
                  >
                    <Clapperboard className="h-3.5 w-3.5" />
                    Storyboard
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => setSelected(project)}>
                    Inspect
                  </Button>
                  <Button size="sm" variant="amber" onClick={() => handleQueueProject(project)}>
                    <CalendarPlus className="h-3.5 w-3.5" />
                    Demo Queue
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Duplicate project"
                    onClick={() => {
                      duplicateProject(project.id);
                      pushToast({ title: "Project duplicated", tone: "info" });
                    }}
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    aria-label="Delete project"
                    className="text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    onClick={() => {
                      deleteProject(project.id);
                      if (selected?.id === project.id) setSelected(null);
                      pushToast({ title: "Project removed", tone: "info" });
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      {activeDetail && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Project details"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl border border-white/12 bg-[#0f141c] p-5 shadow-2xl sm:rounded-2xl sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-white/[0.08] pb-4">
              <div className="min-w-0">
                <h2
                  dir={isRtlLanguage(activeDetail.language) ? "rtl" : "ltr"}
                  className={cn(
                    "font-display text-lg font-semibold text-white",
                    isRtlLanguage(activeDetail.language) && "font-urdu text-right"
                  )}
                >
                  {activeDetail.title}
                </h2>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <ProjectStatusBadge status={activeDetail.status} />
                  <LanguageBadge language={activeDetail.language} />
                  <PlatformBadge platform={activeDetail.platform} />
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close details"
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.08] hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <label className="block space-y-1.5 text-xs font-medium text-slate-400">
                <span>Workflow Status</span>
                <select
                  value={activeDetail.status}
                  onChange={(e) =>
                    updateProject(activeDetail.id, { status: e.target.value as ProjectStatus })
                  }
                  className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
                >
                  <option value="idea" className="bg-[#10151c]">Idea</option>
                  <option value="scripted" className="bg-[#10151c]">Scripted</option>
                  <option value="storyboarded" className="bg-[#10151c]">Storyboarded</option>
                  <option value="ready" className="bg-[#10151c]">Ready (Local)</option>
                  <option value="queued-demo" className="bg-[#10151c]">Queued (Demo)</option>
                </select>
              </label>

              <label className="block space-y-1.5 text-xs font-medium text-slate-400">
                <span>Production Notes</span>
                <textarea
                  rows={3}
                  value={activeDetail.notes}
                  onChange={(e) => updateProject(activeDetail.id, { notes: e.target.value })}
                  className="studio-input w-full rounded-lg p-3 text-sm"
                  placeholder="Add shooting reminders, music notes, or edit links…"
                />
              </label>

              {activeDetail.script && (
                <div className="rounded-xl border border-white/[0.08] bg-black/25 p-4">
                  <p className="mb-2 text-xs font-semibold text-teal-300">Saved Script</p>
                  <p
                    dir={isRtlLanguage(activeDetail.language) ? "rtl" : "ltr"}
                    className={cn(
                      "whitespace-pre-line text-xs leading-relaxed text-slate-200",
                      isRtlLanguage(activeDetail.language) && "font-urdu text-right text-sm"
                    )}
                  >
                    {activeDetail.script.fullNarration}
                  </p>
                </div>
              )}

              {activeDetail.scenes.length > 0 && (
                <div className="rounded-xl border border-white/[0.08] bg-black/25 p-4">
                  <p className="mb-2 text-xs font-semibold text-sky-300">
                    Storyboard Scenes ({activeDetail.scenes.length})
                  </p>
                  <ul className="space-y-2 text-xs text-slate-300">
                    {activeDetail.scenes.map((s) => (
                      <li key={s.id} className="flex justify-between gap-2 border-b border-white/[0.05] pb-1.5 last:border-0">
                        <span className="font-medium text-white">
                          {s.sceneNumber}. {s.title}
                        </span>
                        <span className="font-mono text-slate-500">{s.durationSeconds}s</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="flex flex-wrap justify-end gap-2 pt-2">
                <Button variant="secondary" size="sm" onClick={() => setSelected(null)}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    setActiveProjectId(activeDetail.id);
                    setSelected(null);
                    router.push("/storyboard");
                  }}
                >
                  Open Storyboard
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
