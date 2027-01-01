"use client";

import React, { useRef, useState } from "react";
import {
  Download,
  RotateCcw,
  ShieldAlert,
  Trash2,
  Upload,
} from "lucide-react";
import { useStudio } from "@/context/StudioProvider";
import { DURATION_OPTIONS, NICHE_OPTIONS } from "@/lib/generators";
import type { DurationSeconds, Language, Platform } from "@/types/studio";
import { downloadTextFile } from "@/lib/utils";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/layout/DemoBanner";
import { ErrorState, LoadingState, PageHeader } from "@/components/ui/States";

export default function SettingsPage() {
  const {
    state,
    hydrated,
    updateIntegration,
    updatePreferences,
    exportWorkspaceJson,
    importWorkspaceJson,
    resetWorkspace,
    clearAllData,
    pushToast,
  } = useStudio();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importError, setImportError] = useState<string | null>(null);

  if (!hydrated) {
    return <LoadingState label="Loading settings…" rows={2} />;
  }

  const handleExport = () => {
    downloadTextFile(
      `zain-ai-studio-backup-${new Date().toISOString().slice(0, 10)}.json`,
      exportWorkspaceJson()
    );
    pushToast({ title: "Workspace backup downloaded", tone: "success" });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result ?? "");
      const res = importWorkspaceJson(content);
      if (!res.ok) {
        setImportError(res.error ?? "Failed to import JSON.");
        return;
      }
      setImportError(null);
      pushToast({ title: "Workspace imported from JSON", tone: "success" });
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Integrations & Settings"
        description="Configure YouTube Shorts and TikTok planning metadata, studio defaults, and browser backup controls."
        badge={<Badge tone="amber">OAuth Not Connected</Badge>}
      />

      <DemoBanner
        title="Zero-Budget Security Note"
        description="This MVP deliberately does not ask for API keys, OAuth client secrets, or passwords inside the browser. Production uploads should only run through a secure backend after configuring official Google and TikTok developer apps."
      />

      {/* YouTube & TikTok Integration Cards */}
      <div className="grid gap-5 lg:grid-cols-2">
        {(
          [
            {
              key: "youtube" as const,
              title: "YouTube Shorts",
              subtitle: "YouTube Data API v3",
              scopes: [
                "youtube.upload (upload drafts as private)",
                "youtube.readonly (read channel & video stats)",
                "yt-analytics.readonly (real retention data)",
              ],
            },
            {
              key: "tiktok" as const,
              title: "TikTok",
              subtitle: "TikTok Content Posting API",
              scopes: [
                "user.info.basic (creator profile handle)",
                "video.upload (draft inbox upload)",
                "video.publish (requires TikTok app audit)",
              ],
            },
          ] as const
        ).map((platform) => {
          const cfg = state.integrations[platform.key];
          return (
            <section key={platform.key} className="studio-card space-y-4 rounded-2xl p-5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-semibold text-white">
                    {platform.title}
                  </h2>
                  <p className="text-xs text-slate-400">{platform.subtitle}</p>
                </div>
                <Badge tone="rose">Not Connected</Badge>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs font-medium text-slate-300">
                  <span>Display Channel Label</span>
                  <input
                    type="text"
                    value={cfg.channelName}
                    onChange={(e) =>
                      updateIntegration(platform.key, { channelName: e.target.value })
                    }
                    className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-300">
                  <span>Handle (for local drafts)</span>
                  <input
                    type="text"
                    value={cfg.handle}
                    onChange={(e) => updateIntegration(platform.key, { handle: e.target.value })}
                    className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
                  />
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-300">
                  <span>Default Privacy</span>
                  <select
                    value={cfg.defaultPrivacy}
                    onChange={(e) =>
                      updateIntegration(platform.key, {
                        defaultPrivacy: e.target.value as "private" | "unlisted",
                      })
                    }
                    className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
                  >
                    <option value="private" className="bg-[#10151c]">Private (safest)</option>
                    <option value="unlisted" className="bg-[#10151c]">Unlisted</option>
                  </select>
                </label>
                <label className="space-y-1.5 text-xs font-medium text-slate-300">
                  <span>Default Category</span>
                  <input
                    type="text"
                    value={cfg.defaultCategory}
                    onChange={(e) =>
                      updateIntegration(platform.key, { defaultCategory: e.target.value })
                    }
                    className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
                  />
                </label>
              </div>

              <div className="rounded-xl border border-white/[0.07] bg-black/25 p-3.5 text-xs">
                <p className="font-semibold text-slate-200">Future OAuth Scopes Needed</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-slate-400">
                  {platform.scopes.map((scope) => (
                    <li key={scope}>{scope}</li>
                  ))}
                </ul>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-[11px] text-amber-300/90">
                  Status: Demo preview only (no live token)
                </span>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    pushToast({
                      title: `${platform.title} OAuth not configured`,
                      description:
                        "Set up a backend OAuth route with official developer credentials to enable real uploads.",
                      tone: "warning",
                    })
                  }
                >
                  Check Connection Info
                </Button>
              </div>
            </section>
          );
        })}
      </div>

      {/* Studio Defaults */}
      <section className="studio-card space-y-4 rounded-2xl p-5">
        <h2 className="font-display text-base font-semibold text-white">Studio Defaults</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Creator Name</span>
            <input
              type="text"
              value={state.preferences.creatorName}
              onChange={(e) => updatePreferences({ creatorName: e.target.value })}
              className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
            />
          </label>
          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Default Language</span>
            <select
              value={state.preferences.defaultLanguage}
              onChange={(e) =>
                updatePreferences({ defaultLanguage: e.target.value as Language })
              }
              className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="en" className="bg-[#10151c]">English</option>
              <option value="roman-ur" className="bg-[#10151c]">Roman Urdu</option>
              <option value="ur" className="bg-[#10151c]">Urdu (اردو)</option>
            </select>
          </label>
          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Default Platform</span>
            <select
              value={state.preferences.defaultPlatform}
              onChange={(e) =>
                updatePreferences({ defaultPlatform: e.target.value as Platform })
              }
              className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
            >
              <option value="both" className="bg-[#10151c]">Shorts + TikTok</option>
              <option value="youtube-shorts" className="bg-[#10151c]">YouTube Shorts</option>
              <option value="tiktok" className="bg-[#10151c]">TikTok</option>
            </select>
          </label>
          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Default Niche</span>
            <select
              value={state.preferences.defaultNiche}
              onChange={(e) => updatePreferences({ defaultNiche: e.target.value })}
              className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
            >
              {NICHE_OPTIONS.map((opt) => (
                <option key={opt} value={opt} className="bg-[#10151c]">
                  {opt}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1.5 text-xs font-medium text-slate-300">
            <span>Default Duration</span>
            <select
              value={state.preferences.defaultDuration}
              onChange={(e) =>
                updatePreferences({
                  defaultDuration: Number(e.target.value) as DurationSeconds,
                })
              }
              className="studio-input min-h-10 w-full rounded-lg px-3 text-sm"
            >
              {DURATION_OPTIONS.map((sec) => (
                <option key={sec} value={sec} className="bg-[#10151c]">
                  {sec} seconds
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Local Backup & Reset */}
      <section className="studio-card space-y-4 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-400" />
          <div>
            <h2 className="font-display text-base font-semibold text-white">
              Browser Storage & Backup
            </h2>
            <p className="text-xs text-slate-400">
              Your ideas, projects, storyboards, captions, and queue live only in this browser&apos;s localStorage. Export a JSON backup before switching devices or clearing site data.
            </p>
          </div>
        </div>

        {importError && <ErrorState title="Import failed" message={importError} />}

        <div className="flex flex-wrap gap-2">
          <Button variant="primary" size="sm" onClick={handleExport}>
            <Download className="h-3.5 w-3.5" />
            Export JSON Backup
          </Button>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-3.5 w-3.5" />
            Import JSON Backup
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={handleFileChange}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              resetWorkspace();
              pushToast({ title: "Restored sample workspace", tone: "info" });
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Restore Sample Data
          </Button>
          <Button
            variant="danger"
            size="sm"
            onClick={() => {
              clearAllData();
              pushToast({ title: "Cleared all projects, ideas, and queue items", tone: "warning" });
            }}
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear All Data
          </Button>
        </div>
      </section>
    </div>
  );
}
