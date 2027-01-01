"use client";

import React, { useState } from "react";
import {
  Copy,
  FolderCheck,
  Hash,
  Loader2,
  Sparkles,
} from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import { NICHE_OPTIONS, generateCaptionPackLocally } from "@/lib/generators";
import type { CaptionPack, Language, Platform } from "@/types/studio";
import { cn, copyToClipboard, isRtlLanguage } from "@/lib/utils";
import { Badge, LanguageBadge, PlatformBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/States";

export default function CaptionsPage() {
  const {
    state,
    hydrated,
    activeProjectId,
    attachCaptionsToProject,
    pushToast,
  } = useStudio();

  const initialProject =
    state.projects.find((p) => p.id === activeProjectId) ?? state.projects[0] ?? null;

  const [selectedProjectId, setSelectedProjectId] = useState<string>(initialProject?.id ?? "");
  const [topic, setTopic] = useState<string>(
    initialProject?.title ?? "Zero-Budget Android Shorts Workflow"
  );
  const [niche, setNiche] = useState<string>(
    initialProject?.niche ?? state.preferences.defaultNiche
  );
  const [language, setLanguage] = useState<Language>(
    initialProject?.language ?? state.preferences.defaultLanguage
  );
  const [platform, setPlatform] = useState<Platform>(
    initialProject?.platform ?? state.preferences.defaultPlatform
  );
  const [pack, setPack] = useState<CaptionPack | null>(initialProject?.captions ?? null);
  const [generating, setGenerating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  if (!hydrated) {
    return <LoadingState label="Loading caption studio…" rows={2} />;
  }

  const handleLoadProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    const proj = state.projects.find((p) => p.id === projectId);
    if (!proj) return;
    setTopic(proj.title);
    setNiche(proj.niche);
    setLanguage(proj.language);
    setPlatform(proj.platform);
    setPack(proj.captions ?? null);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      setFormError("Please enter a topic or video title first.");
      return;
    }
    setFormError(null);
    setGenerating(true);

    window.setTimeout(() => {
      const proj = state.projects.find((p) => p.id === selectedProjectId);
      const result = generateCaptionPackLocally({
        topic,
        niche,
        language,
        platform,
        scriptNarration: proj?.script?.fullNarration,
      });
      setPack(result);
      setGenerating(false);
      pushToast({
        title: "Captions & hashtags generated",
        description: "Built locally using rule-based templates.",
        tone: "info",
      });
    }, 340);
  };

  const copyField = async (label: string, text: string) => {
    const ok = await copyToClipboard(text);
    pushToast({
      title: ok ? `${label} copied` : `Could not copy ${label}`,
      tone: ok ? "success" : "error",
    });
  };

  const handleSaveToProject = () => {
    if (!pack || !selectedProjectId) {
      pushToast({
        title: "Select a project first",
        description: "Choose a saved Video Project to attach this caption pack.",
        tone: "warning",
      });
      return;
    }
    attachCaptionsToProject(selectedProjectId, pack);
    pushToast({
      title: "Caption pack attached to project",
      description: "Saved locally in your browser.",
      tone: "success",
    });
  };

  const rtl = isRtlLanguage(pack?.language ?? language);

  return (
    <div>
      <PageHeader
        title="Captions & Hashtags"
        description="Build platform-ready YouTube Shorts descriptions, TikTok captions, pinned comment prompts, SRT previews, and hashtag tiers."
        badge={<Badge tone="amber">Local Template Engine</Badge>}
      />

      <DemoBanner
        title="Offline Caption & Tag Builder"
        description="Descriptions, SRT cue timings, and hashtag groups are generated locally without paid APIs. Review hashtags before posting to ensure relevance."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleGenerate}
          className="studio-card space-y-4 rounded-2xl p-4 sm:p-5 lg:col-span-4"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Hash className="h-4 w-4 text-teal-400" />
            <span>Pack Settings</span>
          </div>

          {formError && <ErrorState message={formError} />}

          <label className="block space-y-1.5 text-xs font-medium text-slate-300">
            <span>Pull From Project (optional)</span>
            <select
              value={selectedProjectId}
              onChange={(e) => handleLoadProject(e.target.value)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              <option value="" className="bg-[#10151c]">Standalone draft</option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#10151c]">
                  {p.title}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-slate-300">
            <span>Video Title / Topic</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              dir={language === "ur" ? "rtl" : "ltr"}
              className={cn(
                "studio-input min-h-11 w-full rounded-lg px-3 text-sm",
                language === "ur" && "font-urdu text-right"
              )}
            />
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-slate-300">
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

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5 text-xs font-medium text-slate-300">
              <span>Language</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as Language)}
                className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
              >
                <option value="en" className="bg-[#10151c]">English</option>
                <option value="roman-ur" className="bg-[#10151c]">Roman Urdu</option>
                <option value="ur" className="bg-[#10151c]">Urdu (اردو)</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-medium text-slate-300">
              <span>Platform</span>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
              >
                <option value="both" className="bg-[#10151c]">Both</option>
                <option value="youtube-shorts" className="bg-[#10151c]">Shorts</option>
                <option value="tiktok" className="bg-[#10151c]">TikTok</option>
              </select>
            </label>
          </div>

          <Button type="submit" variant="primary" disabled={generating} className="w-full">
            {generating ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Generating…
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Generate Pack (Local)
              </>
            )}
          </Button>
        </form>

        <section className="space-y-4 lg:col-span-8">
          {generating ? (
            <LoadingState label="Formatting captions and hashtag groups…" rows={2} />
          ) : !pack ? (
            <div className="studio-card flex min-h-72 flex-col items-center justify-center rounded-2xl p-8 text-center">
              <Hash className="mb-3 h-7 w-7 text-teal-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                No caption pack generated yet
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                Choose a saved project or enter any topic, then generate Shorts & TikTok copy with timed SRT captions and hashtag sets.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <LanguageBadge language={pack.language} />
                  <PlatformBadge platform={pack.platform} />
                </div>
                <Button size="sm" variant="primary" onClick={handleSaveToProject}>
                  <FolderCheck className="h-3.5 w-3.5" />
                  Save to Project
                </Button>
              </div>

              {/* YouTube Shorts Card */}
              <div className="studio-card space-y-3 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">YouTube Shorts Title & Description</h3>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      copyField("YouTube copy", `${pack.youtubeTitle}\n\n${pack.youtubeDescription}`)
                    }
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </Button>
                </div>
                <div
                  dir={rtl ? "rtl" : "ltr"}
                  className={cn(
                    "space-y-2 rounded-xl border border-white/[0.06] bg-black/25 p-3.5 text-sm",
                    rtl && "font-urdu text-right"
                  )}
                >
                  <p className="font-semibold text-white">{pack.youtubeTitle}</p>
                  <p className="whitespace-pre-line text-xs leading-relaxed text-slate-300">
                    {pack.youtubeDescription}
                  </p>
                </div>
              </div>

              {/* TikTok Caption & Pinned Comment */}
              <div className="grid gap-4 md:grid-cols-2">
                <div className="studio-card space-y-3 rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">TikTok Caption</h3>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Copy TikTok caption"
                      onClick={() => copyField("TikTok caption", pack.tiktokCaption)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <p
                    dir={rtl ? "rtl" : "ltr"}
                    className={cn(
                      "rounded-xl border border-white/[0.06] bg-black/25 p-3 text-xs leading-relaxed text-slate-200",
                      rtl && "font-urdu text-right text-sm"
                    )}
                  >
                    {pack.tiktokCaption}
                  </p>
                </div>

                <div className="studio-card space-y-3 rounded-2xl p-4 sm:p-5">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-white">Pinned Comment</h3>
                    <Button
                      size="sm"
                      variant="ghost"
                      aria-label="Copy pinned comment"
                      onClick={() => copyField("Pinned comment", pack.pinnedComment)}
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <p
                    dir={rtl ? "rtl" : "ltr"}
                    className={cn(
                      "rounded-xl border border-white/[0.06] bg-black/25 p-3 text-xs leading-relaxed text-slate-200",
                      rtl && "font-urdu text-right text-sm"
                    )}
                  >
                    {pack.pinnedComment}
                  </p>
                </div>
              </div>

              {/* Hashtag Groups */}
              <div className="studio-card space-y-4 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Hashtag Tiers</h3>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() =>
                      copyField(
                        "All hashtags",
                        [
                          ...pack.hashtags.broad,
                          ...pack.hashtags.niche,
                          ...pack.hashtags.regionLanguage,
                        ].join(" ")
                      )
                    }
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy All
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      { label: "Broad", tags: pack.hashtags.broad, tone: "neutral" },
                      { label: "Niche", tags: pack.hashtags.niche, tone: "teal" },
                      { label: "Region / Language", tags: pack.hashtags.regionLanguage, tone: "sky" },
                    ] as const
                  ).map((group) => (
                    <div key={group.label} className="rounded-xl border border-white/[0.06] bg-black/25 p-3">
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                        {group.label}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {group.tags.map((tag) => (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => copyField(tag, tag)}
                            className="cursor-pointer rounded-md border border-white/10 bg-white/[0.05] px-2 py-1 text-xs text-slate-200 hover:border-teal-400/35 hover:text-teal-300"
                          >
                            {tag}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* SRT Preview */}
              <div className="studio-card space-y-3 rounded-2xl p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-white">Timed Caption Preview (.SRT)</h3>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => copyField("SRT preview", pack.srtPreview)}
                  >
                    <Copy className="h-3.5 w-3.5" />
                    Copy SRT
                  </Button>
                </div>
                <pre className="overflow-x-auto rounded-xl border border-white/[0.06] bg-black/35 p-3.5 font-mono text-xs leading-relaxed text-slate-300">
                  {pack.srtPreview}
                </pre>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
