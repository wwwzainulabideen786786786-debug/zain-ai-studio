"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bookmark,
  BookmarkCheck,
  FileText,
  FolderPlus,
  Lightbulb,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import {
  DURATION_OPTIONS,
  FORMAT_OPTIONS,
  NICHE_OPTIONS,
  generateIdeasLocally,
} from "@/lib/generators";
import type { DurationSeconds, Language, Platform, VideoFormat } from "@/types/studio";
import { cn, isRtlLanguage } from "@/lib/utils";
import { Badge, LanguageBadge, PlatformBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { EmptyState, ErrorState, LoadingState, PageHeader } from "@/components/ui/States";

export default function IdeasPage() {
  const router = useRouter();
  const {
    state,
    hydrated,
    addIdeas,
    toggleSaveIdea,
    deleteIdea,
    clearUnsavedIdeas,
    createProject,
    setDraftScriptSeed,
    pushToast,
  } = useStudio();

  const [niche, setNiche] = useState<string>(state.preferences.defaultNiche);
  const [keyword, setKeyword] = useState("");
  const [language, setLanguage] = useState<Language>(state.preferences.defaultLanguage);
  const [platform, setPlatform] = useState<Platform>(state.preferences.defaultPlatform);
  const [format, setFormat] = useState<VideoFormat>("tips");
  const [duration, setDuration] = useState<DurationSeconds>(state.preferences.defaultDuration);
  const [generating, setGenerating] = useState(false);
  const [seedOffset, setSeedOffset] = useState(0);
  const [formError, setFormError] = useState<string | null>(null);
  const [filterTab, setFilterTab] = useState<"all" | "saved">("all");
  const [filterLang, setFilterLang] = useState<"all" | Language>("all");

  const filteredIdeas = useMemo(() => {
    return state.ideas.filter((idea) => {
      if (filterTab === "saved" && !idea.saved) return false;
      if (filterLang !== "all" && idea.language !== filterLang) return false;
      return true;
    });
  }, [state.ideas, filterTab, filterLang]);

  if (!hydrated) {
    return <LoadingState label="Loading idea bank…" rows={3} />;
  }

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!niche.trim()) {
      setFormError("Please select a niche before generating ideas.");
      return;
    }
    setFormError(null);
    setGenerating(true);

    window.setTimeout(() => {
      const nextOffset = seedOffset + 1;
      const batch = generateIdeasLocally({
        niche,
        keyword,
        platform,
        language,
        format,
        duration,
        seedOffset: nextOffset,
      });
      setSeedOffset(nextOffset);
      addIdeas(batch);
      setGenerating(false);
      pushToast({
        title: `Generated ${batch.length} local template ideas`,
        description: "Created offline using curated formulas — no external AI API called.",
        tone: "info",
      });
    }, 380);
  };

  const handleSendToScript = (idea: (typeof state.ideas)[number]) => {
    setDraftScriptSeed({
      topic: idea.title,
      niche: idea.niche,
      language: idea.language,
      platform: idea.platform,
      durationSeconds: idea.estimatedDuration,
    });
    router.push("/scripts");
  };

  const handleSaveAsProject = (idea: (typeof state.ideas)[number]) => {
    createProject({
      title: idea.title,
      niche: idea.niche,
      platform: idea.platform,
      language: idea.language,
      status: "idea",
      durationSeconds: idea.estimatedDuration,
      notes: `Hook: ${idea.hook}\nAngle: ${idea.angle}\nSuggested CTA: ${idea.cta}`,
    });
    pushToast({
      title: "Saved to Video Projects",
      description: "Stored locally in your browser library.",
      tone: "success",
    });
  };

  return (
    <div>
      <PageHeader
        title="AI Content Ideas"
        description="Brainstorm high-retention YouTube Shorts and TikTok hooks tailored for English, Urdu, and Roman Urdu audiences."
        badge={<Badge tone="amber">Local Template Engine</Badge>}
      />

      <DemoBanner
        title="Zero-Budget Demo Generator"
        description="Ideas are generated deterministically inside your browser using structured hook templates. No paid AI API keys are required or contacted."
      />

      {/* Generator Form */}
      <form onSubmit={handleGenerate} className="studio-card mb-6 rounded-2xl p-4 sm:p-6">
        <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-white">
          <Sparkles className="h-4 w-4 text-teal-400" />
          <span>Idea Generator Parameters</span>
        </div>

        {formError && (
          <div className="mb-4">
            <ErrorState message={formError} />
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Niche</span>
            <select
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              {NICHE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#10151c]">
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Topic / Keyword (optional)</span>
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="e.g. CapCut, Budget Mic, Reels Hooks"
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            />
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as Language)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              <option value="en" className="bg-[#10151c]">English</option>
              <option value="roman-ur" className="bg-[#10151c]">Roman Urdu</option>
              <option value="ur" className="bg-[#10151c]">Urdu (اردو - RTL)</option>
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Platform</span>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value as Platform)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              <option value="both" className="bg-[#10151c]">YouTube Shorts & TikTok</option>
              <option value="youtube-shorts" className="bg-[#10151c]">YouTube Shorts</option>
              <option value="tiktok" className="bg-[#10151c]">TikTok</option>
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Format</span>
            <select
              value={format}
              onChange={(e) => setFormat(e.target.value as VideoFormat)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              {FORMAT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-[#10151c]">
                  {opt.label}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Target Length</span>
            <select
              value={duration}
              onChange={(e) => setDuration(Number(e.target.value) as DurationSeconds)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              {DURATION_OPTIONS.map((sec) => (
                <option key={sec} value={sec} className="bg-[#10151c]">
                  {sec} seconds
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[11px] text-slate-500">
            Each run adds 5 structured ideas to your local idea bank.
          </p>
          <Button type="submit" variant="primary" disabled={generating} className="w-full sm:w-auto">
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Drafting locally…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate 5 Ideas (Local)
              </>
            )}
          </Button>
        </div>
      </form>

      {/* Filter Bar */}
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterTab("all")}
            className={cn(
              "min-h-9 rounded-lg px-3 text-xs font-medium transition-colors",
              filterTab === "all"
                ? "bg-teal-500/15 text-teal-300 border border-teal-400/25"
                : "bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white"
            )}
          >
            All Ideas ({state.ideas.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("saved")}
            className={cn(
              "min-h-9 rounded-lg px-3 text-xs font-medium transition-colors",
              filterTab === "saved"
                ? "bg-teal-500/15 text-teal-300 border border-teal-400/25"
                : "bg-white/[0.04] text-slate-400 border border-white/10 hover:text-white"
            )}
          >
            Saved ({state.ideas.filter((i) => i.saved).length})
          </button>
          <select
            value={filterLang}
            onChange={(e) => setFilterLang(e.target.value as "all" | Language)}
            aria-label="Filter ideas by language"
            className="studio-input min-h-9 rounded-lg px-2.5 text-xs"
          >
            <option value="all" className="bg-[#10151c]">All Languages</option>
            <option value="en" className="bg-[#10151c]">English</option>
            <option value="roman-ur" className="bg-[#10151c]">Roman Urdu</option>
            <option value="ur" className="bg-[#10151c]">Urdu</option>
          </select>
        </div>

        {state.ideas.some((i) => !i.saved) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              clearUnsavedIdeas();
              pushToast({ title: "Cleared unsaved ideas", tone: "info" });
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear Unsaved
          </Button>
        )}
      </div>

      {/* Ideas Grid */}
      {generating ? (
        <LoadingState label="Building idea cards from local templates…" rows={3} />
      ) : filteredIdeas.length === 0 ? (
        <EmptyState
          icon={Lightbulb}
          title="No ideas match your filter"
          description="Generate a fresh batch above or switch your saved/language filter."
          actionLabel="Reset Filters"
          onAction={() => {
            setFilterTab("all");
            setFilterLang("all");
          }}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredIdeas.map((idea) => {
            const rtl = isRtlLanguage(idea.language);
            return (
              <article key={idea.id} className="studio-card flex flex-col rounded-2xl p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <LanguageBadge language={idea.language} />
                    <PlatformBadge platform={idea.platform} />
                    <Badge tone="neutral">{idea.estimatedDuration}s</Badge>
                    {idea.source === "local-template" && (
                      <Badge tone="amber">Template</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleSaveIdea(idea.id)}
                      aria-label={idea.saved ? "Unsave idea" : "Save idea"}
                      className={cn(
                        "flex h-9 w-9 items-center justify-center rounded-lg transition-colors",
                        idea.saved
                          ? "bg-teal-500/15 text-teal-300"
                          : "text-slate-400 hover:bg-white/[0.06] hover:text-white"
                      )}
                    >
                      {idea.saved ? (
                        <BookmarkCheck className="h-4 w-4" />
                      ) : (
                        <Bookmark className="h-4 w-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteIdea(idea.id)}
                      aria-label="Delete idea"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div dir={rtl ? "rtl" : "ltr"} className={cn("mt-3 space-y-2.5", rtl && "font-urdu text-right")}>
                  <h3 className="font-display text-base font-semibold leading-snug text-white">
                    {idea.title}
                  </h3>
                  <div className="rounded-xl border border-white/[0.06] bg-black/25 p-3">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-400/90">
                      {rtl ? "ہک لائن" : "Hook"}
                    </p>
                    <p className="mt-1 text-sm text-slate-200">{idea.hook}</p>
                  </div>
                  <p className="text-xs leading-relaxed text-slate-400">{idea.angle}</p>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
                  <Button size="sm" variant="primary" onClick={() => handleSendToScript(idea)}>
                    <FileText className="h-3.5 w-3.5" />
                    Send to Script
                  </Button>
                  <Button size="sm" variant="secondary" onClick={() => handleSaveAsProject(idea)}>
                    <FolderPlus className="h-3.5 w-3.5" />
                    Save Project
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
