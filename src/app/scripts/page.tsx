"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Clapperboard,
  Copy,
  FolderPlus,
  Hash,
  Loader2,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import {
  DURATION_OPTIONS,
  HOOK_STYLE_OPTIONS,
  TONE_OPTIONS,
  generateScriptLocally,
  generateStoryboardFromScript,
} from "@/lib/generators";
import type {
  DurationSeconds,
  HookStyle,
  Language,
  Platform,
  ScriptData,
  ScriptTone,
} from "@/types/studio";
import {
  cn,
  copyToClipboard,
  countWords,
  estimateReadingSeconds,
  isRtlLanguage,
} from "@/lib/utils";
import { Badge, LanguageBadge, PlatformBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/States";

export default function ScriptsPage() {
  const router = useRouter();
  const {
    state,
    hydrated,
    draftScriptSeed,
    setDraftScriptSeed,
    createProject,
    attachScriptToProject,
    updateProjectScenes,
    setActiveProjectId,
    pushToast,
  } = useStudio();

  const [topic, setTopic] = useState("Zero-Budget Android Editing Workflow");
  const [language, setLanguage] = useState<Language>("roman-ur");
  const [platform, setPlatform] = useState<Platform>("both");
  const [hookStyle, setHookStyle] = useState<HookStyle>("curiosity");
  const [tone, setTone] = useState<ScriptTone>("conversational");
  const [duration, setDuration] = useState<DurationSeconds>(30);
  const [cta, setCta] = useState("");
  const [variation, setVariation] = useState(0);
  const [targetProjectId, setTargetProjectId] = useState<string>("");
  const [script, setScript] = useState<ScriptData | null>(null);
  const [editableNarration, setEditableNarration] = useState("");
  const [generating, setGenerating] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    if (draftScriptSeed) {
      const timer = window.setTimeout(() => {
        setTopic(draftScriptSeed.topic);
        if (draftScriptSeed.language) setLanguage(draftScriptSeed.language);
        if (draftScriptSeed.platform) setPlatform(draftScriptSeed.platform);
        if (draftScriptSeed.durationSeconds) setDuration(draftScriptSeed.durationSeconds);
        if (draftScriptSeed.projectId) setTargetProjectId(draftScriptSeed.projectId);
        setDraftScriptSeed(null);
      }, 0);
      return () => window.clearTimeout(timer);
    }
  }, [hydrated, draftScriptSeed, setDraftScriptSeed]);

  if (!hydrated) {
    return <LoadingState label="Loading script studio…" rows={3} />;
  }

  const runGeneration = (nextVariation: number) => {
    if (!topic.trim()) {
      setFormError("Please enter a video topic or hook prompt first.");
      return;
    }
    setFormError(null);
    setGenerating(true);

    window.setTimeout(() => {
      const result = generateScriptLocally({
        topic,
        language,
        platform,
        hookStyle,
        tone,
        durationSeconds: duration,
        cta,
        variation: nextVariation,
      });
      setVariation(nextVariation);
      setScript(result);
      setEditableNarration(result.fullNarration);
      setGenerating(false);
      pushToast({
        title: "Local script draft ready",
        description: "Generated with curated offline templates — review and personalize before recording.",
        tone: "info",
      });
    }, 420);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runGeneration(variation);
  };

  const handleCopy = async () => {
    if (!editableNarration.trim()) return;
    const ok = await copyToClipboard(editableNarration);
    pushToast({
      title: ok ? "Script copied" : "Copy failed — select text manually",
      tone: ok ? "success" : "error",
    });
  };

  const buildMergedScript = (): ScriptData | null => {
    if (!script) return null;
    return {
      ...script,
      fullNarration: editableNarration,
      updatedAt: new Date().toISOString(),
    };
  };

  const handleSaveToProject = () => {
    const merged = buildMergedScript();
    if (!merged) return;

    if (targetProjectId) {
      attachScriptToProject(targetProjectId, merged);
      setActiveProjectId(targetProjectId);
      pushToast({
        title: "Script attached to project",
        description: "Saved locally in your browser.",
        tone: "success",
      });
      return;
    }

    const created = createProject({
      title: merged.topic,
      niche: state.preferences.defaultNiche,
      platform: merged.platform,
      language: merged.language,
      status: "scripted",
      durationSeconds: merged.durationSeconds,
      notes: "Drafted with Zain AI Studio local script template engine.",
      script: merged,
    });
    setTargetProjectId(created.id);
    pushToast({
      title: "Created new Video Project",
      description: "Script saved to localStorage.",
      tone: "success",
    });
  };

  const handleSendToStoryboard = () => {
    const merged = buildMergedScript();
    if (!merged) return;

    const generatedScenes = generateStoryboardFromScript(merged);
    let pid = targetProjectId;
    if (pid) {
      attachScriptToProject(pid, merged);
      updateProjectScenes(pid, generatedScenes);
    } else {
      const created = createProject({
        title: merged.topic,
        niche: state.preferences.defaultNiche,
        platform: merged.platform,
        language: merged.language,
        status: "storyboarded",
        durationSeconds: merged.durationSeconds,
        notes: "Generated script and storyboard locally.",
        script: merged,
        scenes: generatedScenes,
      });
      pid = created.id;
    }
    setActiveProjectId(pid);
    pushToast({
      title: `Built ${generatedScenes.length} storyboard scenes`,
      description: "Opening Storyboard editor.",
      tone: "success",
    });
    router.push("/storyboard");
  };

  const activeLanguage = script?.language ?? language;
  const rtl = isRtlLanguage(activeLanguage);
  const words = countWords(editableNarration);
  const estSeconds = estimateReadingSeconds(editableNarration, activeLanguage);

  return (
    <div>
      <PageHeader
        title="Script Generator"
        description="Draft structured Shorts & TikTok scripts with hooks, timed beats, and narration in English, Urdu (RTL), and Roman Urdu."
        badge={<Badge tone="amber">Local Demo Engine</Badge>}
      />

      <DemoBanner
        title="Template-Based Generation"
        description="Scripts are assembled locally inside your browser with zero API cost. Edit any line freely to match your voice, examples, and facts before filming."
      />

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Controls Panel */}
        <form
          onSubmit={handleSubmit}
          className="studio-card space-y-4 rounded-2xl p-4 sm:p-5 lg:col-span-5"
        >
          <div className="flex items-center gap-2 text-sm font-semibold text-white">
            <Sparkles className="h-4 w-4 text-teal-400" />
            <span>Script Setup</span>
          </div>

          {formError && <ErrorState message={formError} />}

          {/* Language segmented buttons */}
          <div className="space-y-1.5">
            <span className="text-xs font-medium text-slate-300">Language</span>
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-white/10 bg-black/30 p-1">
              {(
                [
                  { id: "en", label: "English" },
                  { id: "roman-ur", label: "Roman Urdu" },
                  { id: "ur", label: "اردو" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setLanguage(opt.id)}
                  className={cn(
                    "min-h-10 rounded-lg px-2 text-xs font-semibold transition-colors",
                    language === opt.id
                      ? "bg-teal-500 text-slate-950"
                      : "text-slate-300 hover:bg-white/[0.06]"
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-slate-300">
            <span>Video Topic</span>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              dir={language === "ur" ? "rtl" : "ltr"}
              placeholder={
                language === "ur"
                  ? "مثال: موبائل سے تیز ایڈیٹنگ"
                  : "e.g. 3 Free AI Tools for Android Creators"
              }
              className={cn(
                "studio-input min-h-11 w-full rounded-lg px-3 text-sm",
                language === "ur" && "font-urdu text-right"
              )}
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1.5 text-xs font-medium text-slate-300">
              <span>Platform</span>
              <select
                value={platform}
                onChange={(e) => setPlatform(e.target.value as Platform)}
                className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
              >
                <option value="both" className="bg-[#10151c]">Both</option>
                <option value="youtube-shorts" className="bg-[#10151c]">YouTube Shorts</option>
                <option value="tiktok" className="bg-[#10151c]">TikTok</option>
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-medium text-slate-300">
              <span>Duration</span>
              <select
                value={duration}
                onChange={(e) => setDuration(Number(e.target.value) as DurationSeconds)}
                className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
              >
                {DURATION_OPTIONS.map((sec) => (
                  <option key={sec} value={sec} className="bg-[#10151c]">
                    {sec} sec
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-medium text-slate-300">
              <span>Hook Style</span>
              <select
                value={hookStyle}
                onChange={(e) => setHookStyle(e.target.value as HookStyle)}
                className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
              >
                {HOOK_STYLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#10151c]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="space-y-1.5 text-xs font-medium text-slate-300">
              <span>Tone</span>
              <select
                value={tone}
                onChange={(e) => setTone(e.target.value as ScriptTone)}
                className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
              >
                {TONE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value} className="bg-[#10151c]">
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block space-y-1.5 text-xs font-medium text-slate-300">
            <span>Custom Call-to-Action (optional)</span>
            <input
              type="text"
              value={cta}
              onChange={(e) => setCta(e.target.value)}
              dir={language === "ur" ? "rtl" : "ltr"}
              placeholder={
                language === "ur"
                  ? "خالی چھوڑیں یا اپنی مرضی کی کال ٹو ایکشن لکھیں"
                  : "Leave blank for language default CTA"
              }
              className={cn(
                "studio-input min-h-11 w-full rounded-lg px-3 text-sm",
                language === "ur" && "font-urdu text-right"
              )}
            />
          </label>

          <label className="block space-y-1.5 text-xs font-medium text-slate-300">
            <span>Attach to Project (optional)</span>
            <select
              value={targetProjectId}
              onChange={(e) => setTargetProjectId(e.target.value)}
              className="studio-input min-h-11 w-full rounded-lg px-3 text-sm"
            >
              <option value="" className="bg-[#10151c]">Create new project on save</option>
              {state.projects.map((p) => (
                <option key={p.id} value={p.id} className="bg-[#10151c]">
                  {p.title}
                </option>
              ))}
            </select>
          </label>

          <div className="flex gap-2 pt-1">
            <Button type="submit" variant="primary" disabled={generating} className="flex-1">
              {generating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Drafting…
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Generate Script
                </>
              )}
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={generating}
              onClick={() => runGeneration(variation + 1)}
              aria-label="Generate another variation"
              title="Next template variation"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </form>

        {/* Output Panel */}
        <section className="space-y-4 lg:col-span-7">
          {generating ? (
            <LoadingState label="Assembling timed beats locally…" rows={2} />
          ) : !script ? (
            <div className="studio-card flex min-h-80 flex-col items-center justify-center rounded-2xl p-8 text-center">
              <Sparkles className="mb-3 h-7 w-7 text-teal-400" />
              <h2 className="font-display text-lg font-semibold text-white">
                Ready to draft your script
              </h2>
              <p className="mt-1.5 max-w-md text-sm text-slate-400">
                Choose English, Roman Urdu, or Urdu (RTL), enter a topic, and tap Generate Script. You can edit the full narration and convert it directly into storyboard scenes.
              </p>
            </div>
          ) : (
            <div className="studio-card space-y-5 rounded-2xl p-4 sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <LanguageBadge language={script.language} />
                  <PlatformBadge platform={script.platform} />
                  <Badge tone="neutral">{words} words</Badge>
                  <Badge
                    tone={Math.abs(estSeconds - script.durationSeconds) <= 8 ? "emerald" : "amber"}
                  >
                    ~{estSeconds}s read
                  </Badge>
                </div>
                <Button size="sm" variant="secondary" onClick={handleCopy}>
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </Button>
              </div>

              {/* Timed Beats */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Structured Beats (Variation #{script.variation + 1})
                </h3>
                {script.beats.map((beat) => (
                  <div
                    key={beat.id}
                    className="rounded-xl border border-white/[0.07] bg-black/25 p-3.5"
                  >
                    <div className="mb-1.5 flex items-center justify-between text-[11px]">
                      <span className="font-semibold text-teal-300">{beat.label}</span>
                      <span className="font-mono text-slate-500">{beat.timeRange}</span>
                    </div>
                    <p
                      dir={rtl ? "rtl" : "ltr"}
                      className={cn(
                        "text-sm leading-relaxed text-slate-100",
                        rtl && "font-urdu text-right text-base"
                      )}
                    >
                      {beat.text}
                    </p>
                  </div>
                ))}
              </div>

              {/* Editable Narration */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Full Narration (Editable)
                </label>
                <textarea
                  value={editableNarration}
                  onChange={(e) => setEditableNarration(e.target.value)}
                  rows={8}
                  dir={rtl ? "rtl" : "ltr"}
                  className={cn(
                    "studio-input w-full rounded-xl p-3.5 text-sm leading-relaxed",
                    rtl && "font-urdu text-right text-base"
                  )}
                />
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-white/[0.03] p-3 text-xs text-slate-300">
                <span className="font-semibold text-teal-300">Pacing note: </span>
                {script.pacingNote}
              </div>

              {/* Next Actions */}
              <div className="flex flex-wrap gap-2 border-t border-white/[0.07] pt-4">
                <Button variant="primary" size="sm" onClick={handleSendToStoryboard}>
                  <Clapperboard className="h-3.5 w-3.5" />
                  Build Storyboard
                </Button>
                <Button variant="secondary" size="sm" onClick={handleSaveToProject}>
                  <FolderPlus className="h-3.5 w-3.5" />
                  Save to Projects
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    handleSaveToProject();
                    router.push("/captions");
                  }}
                >
                  <Hash className="h-3.5 w-3.5" />
                  Generate Captions
                </Button>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
