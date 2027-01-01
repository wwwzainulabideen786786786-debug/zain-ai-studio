"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowDown,
  ArrowUp,
  Clapperboard,
  Copy,
  Plus,
  Trash2,
  Wand2,
} from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import { generateScriptLocally, generateStoryboardFromScript } from "@/lib/generators";
import type { StoryboardScene } from "@/types/studio";
import { cn, copyToClipboard, createId, isRtlLanguage } from "@/lib/utils";
import { Badge, LanguageBadge, PlatformBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { EmptyState, LoadingState, PageHeader } from "@/components/ui/States";

export default function StoryboardPage() {
  const {
    state,
    hydrated,
    activeProjectId,
    setActiveProjectId,
    updateProjectScenes,
    createProject,
    pushToast,
  } = useStudio();

  const [newSceneTitle, setNewSceneTitle] = useState("");
  const selectedProject =
    state.projects.find((p) => p.id === activeProjectId) ?? state.projects[0] ?? null;

  if (!hydrated) {
    return <LoadingState label="Loading storyboard workspace…" rows={3} />;
  }

  const handleAutoBuild = () => {
    if (!selectedProject) return;
    const baseScript =
      selectedProject.script ??
      generateScriptLocally({
        topic: selectedProject.title,
        language: selectedProject.language,
        platform: selectedProject.platform,
        hookStyle: "curiosity",
        tone: "conversational",
        durationSeconds: selectedProject.durationSeconds,
        cta: "",
      });
    const scenes = generateStoryboardFromScript(baseScript);
    updateProjectScenes(selectedProject.id, scenes);
    pushToast({
      title: `Generated ${scenes.length} storyboard scenes`,
      description: "Created from project script using local templates.",
      tone: "success",
    });
  };

  const handleAddScene = () => {
    if (!selectedProject) return;
    const title = newSceneTitle.trim() || `Scene ${selectedProject.scenes.length + 1}`;
    const newScene: StoryboardScene = {
      id: createId("scene"),
      sceneNumber: selectedProject.scenes.length + 1,
      title,
      durationSeconds: 5,
      visualPrompt: "",
      cameraCue: "Medium frame to camera",
      onScreenText: "",
      narration: "",
    };
    updateProjectScenes(selectedProject.id, [...selectedProject.scenes, newScene]);
    setNewSceneTitle("");
    pushToast({ title: "Scene added", tone: "info" });
  };

  const handleUpdateScene = (sceneId: string, patch: Partial<StoryboardScene>) => {
    if (!selectedProject) return;
    const next = selectedProject.scenes.map((s) =>
      s.id === sceneId ? { ...s, ...patch } : s
    );
    updateProjectScenes(selectedProject.id, next);
  };

  const handleMoveScene = (index: number, direction: -1 | 1) => {
    if (!selectedProject) return;
    const target = index + direction;
    if (target < 0 || target >= selectedProject.scenes.length) return;
    const next = [...selectedProject.scenes];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    updateProjectScenes(selectedProject.id, next);
  };

  const handleDeleteScene = (sceneId: string) => {
    if (!selectedProject) return;
    updateProjectScenes(
      selectedProject.id,
      selectedProject.scenes.filter((s) => s.id !== sceneId)
    );
  };

  const handleCopyStoryboard = async () => {
    if (!selectedProject || selectedProject.scenes.length === 0) return;
    const formatted = selectedProject.scenes
      .map(
        (s) =>
          `Scene ${s.sceneNumber}: ${s.title} (${s.durationSeconds}s)\nCamera: ${s.cameraCue}\nVisual: ${s.visualPrompt}\nOn-Screen Text: ${s.onScreenText}\nNarration: ${s.narration}`
      )
      .join("\n\n---\n\n");
    const ok = await copyToClipboard(formatted);
    pushToast({
      title: ok ? "Storyboard copied to clipboard" : "Copy failed — try selecting manually",
      tone: ok ? "success" : "error",
    });
  };

  const handleCreateQuickProject = () => {
    const project = createProject({
      title: "Untitled Short Storyboard",
      niche: state.preferences.defaultNiche,
      platform: state.preferences.defaultPlatform,
      language: state.preferences.defaultLanguage,
      status: "idea",
      durationSeconds: 30,
      notes: "Created from Storyboard page.",
    });
    setActiveProjectId(project.id);
  };

  const totalSeconds =
    selectedProject?.scenes.reduce((acc, s) => acc + (Number(s.durationSeconds) || 0), 0) ?? 0;
  const rtl = selectedProject ? isRtlLanguage(selectedProject.language) : false;

  return (
    <div>
      <PageHeader
        title="Video Storyboard"
        description="Plan every shot with visual cues, camera framing, on-screen text, and narration synced to your project."
        badge={<Badge tone="teal">Saved Locally</Badge>}
        actions={
          selectedProject && selectedProject.scenes.length > 0 ? (
            <Button variant="secondary" size="sm" onClick={handleCopyStoryboard}>
              <Copy className="h-3.5 w-3.5" />
              Copy Sheet
            </Button>
          ) : undefined
        }
      />

      <DemoBanner
        title="Local Storyboard Planner"
        description="Auto-build maps your script beats into editable scenes. No cloud video rendering or AI image generation is billed or run in this zero-budget MVP."
      />

      {!selectedProject ? (
        <EmptyState
          icon={Clapperboard}
          title="No video projects available"
          description="Create a project first so your storyboard scenes persist in browser storage."
          actionLabel="Create Blank Project"
          onAction={handleCreateQuickProject}
        />
      ) : (
        <>
          {/* Project Picker & Runtime Meter */}
          <div className="studio-card mb-6 flex flex-col gap-4 rounded-2xl p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0 flex-1 space-y-2">
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Active Project
              </label>
              <select
                value={selectedProject.id}
                onChange={(e) => setActiveProjectId(e.target.value)}
                className="studio-input min-h-11 w-full max-w-md rounded-lg px-3 text-sm"
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id} className="bg-[#10151c]">
                    {p.title} ({p.scenes.length} scenes)
                  </option>
                ))}
              </select>
              <div className="flex flex-wrap items-center gap-1.5">
                <LanguageBadge language={selectedProject.language} />
                <PlatformBadge platform={selectedProject.platform} />
                <Badge
                  tone={
                    totalSeconds > 0 && totalSeconds <= selectedProject.durationSeconds + 5
                      ? "emerald"
                      : totalSeconds > selectedProject.durationSeconds + 5
                      ? "amber"
                      : "neutral"
                  }
                >
                  {totalSeconds}s / {selectedProject.durationSeconds}s target
                </Badge>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="primary" size="sm" onClick={handleAutoBuild}>
                <Wand2 className="h-3.5 w-3.5" />
                Auto-Build Scenes
              </Button>
              <Link href="/captions">
                <Button variant="secondary" size="sm">
                  Next: Captions →
                </Button>
              </Link>
            </div>
          </div>

          {/* Add Scene Bar */}
          <div className="mb-5 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={newSceneTitle}
              onChange={(e) => setNewSceneTitle(e.target.value)}
              placeholder="New scene title (e.g. Reveal Result, Screen Recording)…"
              className="studio-input min-h-11 flex-1 rounded-lg px-3 text-sm"
            />
            <Button variant="secondary" onClick={handleAddScene}>
              <Plus className="h-4 w-4" />
              Add Scene
            </Button>
          </div>

          {/* Scenes List */}
          {selectedProject.scenes.length === 0 ? (
            <EmptyState
              icon={Clapperboard}
              title="No storyboard scenes yet"
              description="Tap Auto-Build Scenes to convert your script into shot-by-shot cards, or add scenes manually above."
              actionLabel="Auto-Build Scenes"
              onAction={handleAutoBuild}
            />
          ) : (
            <div className="space-y-4">
              {selectedProject.scenes.map((scene, index) => (
                <article
                  key={scene.id}
                  className="studio-card rounded-2xl p-4 sm:p-5"
                >
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.07] pb-3">
                    <div className="flex min-w-0 flex-1 items-center gap-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-teal-500/15 font-mono text-xs font-bold text-teal-300">
                        {String(scene.sceneNumber).padStart(2, "0")}
                      </span>
                      <input
                        type="text"
                        value={scene.title}
                        onChange={(e) => handleUpdateScene(scene.id, { title: e.target.value })}
                        aria-label={`Scene ${scene.sceneNumber} title`}
                        className="studio-input min-h-9 min-w-0 flex-1 rounded-lg px-2.5 text-sm font-semibold"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <label className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-black/25 px-2.5 py-1 text-xs text-slate-300">
                        <span>Sec</span>
                        <input
                          type="number"
                          min={1}
                          max={60}
                          value={scene.durationSeconds}
                          onChange={(e) =>
                            handleUpdateScene(scene.id, {
                              durationSeconds: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="w-10 bg-transparent text-right font-mono text-white focus:outline-none"
                        />
                      </label>
                      <button
                        type="button"
                        disabled={index === 0}
                        onClick={() => handleMoveScene(index, -1)}
                        aria-label="Move scene up"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        disabled={index === selectedProject.scenes.length - 1}
                        onClick={() => handleMoveScene(index, 1)}
                        aria-label="Move scene down"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-white/[0.06] hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteScene(scene.id)}
                        aria-label="Delete scene"
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-3 md:grid-cols-2">
                    <label className="space-y-1 text-xs font-medium text-slate-400">
                      <span>Visual Direction / Shot Description</span>
                      <textarea
                        rows={2}
                        value={scene.visualPrompt}
                        onChange={(e) =>
                          handleUpdateScene(scene.id, { visualPrompt: e.target.value })
                        }
                        dir={rtl ? "rtl" : "ltr"}
                        placeholder="Describe what appears on screen…"
                        className={cn(
                          "studio-input w-full rounded-lg p-2.5 text-sm",
                          rtl && "font-urdu text-right"
                        )}
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-slate-400">
                      <span>Narration / Voiceover Text</span>
                      <textarea
                        rows={2}
                        value={scene.narration}
                        onChange={(e) =>
                          handleUpdateScene(scene.id, { narration: e.target.value })
                        }
                        dir={rtl ? "rtl" : "ltr"}
                        placeholder="Spoken line for this scene…"
                        className={cn(
                          "studio-input w-full rounded-lg p-2.5 text-sm",
                          rtl && "font-urdu text-right"
                        )}
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-slate-400">
                      <span>Camera / Framing Cue</span>
                      <input
                        type="text"
                        value={scene.cameraCue}
                        onChange={(e) =>
                          handleUpdateScene(scene.id, { cameraCue: e.target.value })
                        }
                        placeholder="e.g. Tight selfie punch-in"
                        className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
                      />
                    </label>

                    <label className="space-y-1 text-xs font-medium text-slate-400">
                      <span>On-Screen Text Overlay</span>
                      <input
                        type="text"
                        value={scene.onScreenText}
                        onChange={(e) =>
                          handleUpdateScene(scene.id, { onScreenText: e.target.value })
                        }
                        dir={rtl ? "rtl" : "ltr"}
                        placeholder="Short punchy caption…"
                        className={cn(
                          "studio-input min-h-10 w-full rounded-lg px-3 text-sm",
                          rtl && "font-urdu text-right"
                        )}
                      />
                    </label>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
