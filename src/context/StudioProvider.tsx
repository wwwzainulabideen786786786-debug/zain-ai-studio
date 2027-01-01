"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type {
  CaptionPack,
  ContentIdea,
  DraftScriptSeed,
  IntegrationConfig,
  QueueItem,
  QueueStatus,
  ScriptData,
  StoryboardScene,
  StudioPreferences,
  StudioState,
  VideoProject,
} from "@/types/studio";
import { STATIC_SEED_EPOCH, createSeedState } from "@/data/seed";
import { loadStudioState, parseImportedState, saveStudioState } from "@/lib/storage";
import { createId } from "@/lib/utils";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone: "info" | "success" | "warning" | "error";
}

interface StudioContextValue {
  state: StudioState;
  hydrated: boolean;
  storageError: string | null;
  dismissStorageError: () => void;
  activeProjectId: string | null;
  setActiveProjectId: (id: string | null) => void;
  draftScriptSeed: DraftScriptSeed | null;
  setDraftScriptSeed: (seed: DraftScriptSeed | null) => void;
  toasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  // Ideas
  addIdeas: (ideas: ContentIdea[]) => void;
  toggleSaveIdea: (id: string) => void;
  deleteIdea: (id: string) => void;
  clearUnsavedIdeas: () => void;
  // Projects
  createProject: (
    partial: Omit<VideoProject, "id" | "createdAt" | "updatedAt" | "scenes" | "source"> & {
      scenes?: StoryboardScene[];
    }
  ) => VideoProject;
  updateProject: (id: string, patch: Partial<VideoProject>) => void;
  deleteProject: (id: string) => void;
  duplicateProject: (id: string) => VideoProject | null;
  attachScriptToProject: (projectId: string, script: ScriptData) => void;
  updateProjectScenes: (projectId: string, scenes: StoryboardScene[]) => void;
  attachCaptionsToProject: (projectId: string, captions: CaptionPack) => void;
  // Queue
  addQueueItem: (item: Omit<QueueItem, "id" | "createdAt">) => QueueItem;
  updateQueueStatus: (id: string, status: QueueStatus) => void;
  updateQueueItem: (id: string, patch: Partial<QueueItem>) => void;
  deleteQueueItem: (id: string) => void;
  // Settings & Workspace
  updateIntegration: (
    platform: "youtube" | "tiktok",
    patch: Partial<IntegrationConfig>
  ) => void;
  updatePreferences: (patch: Partial<StudioPreferences>) => void;
  exportWorkspaceJson: () => string;
  importWorkspaceJson: (raw: string) => { ok: boolean; error?: string };
  resetWorkspace: () => void;
  clearAllData: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<StudioState>(() => createSeedState(STATIC_SEED_EPOCH));
  const [hydrated, setHydrated] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [draftScriptSeed, setDraftScriptSeed] = useState<DraftScriptSeed | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const pushToast = useCallback((toast: Omit<ToastItem, "id">) => {
    const id = createId("toast");
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const dismissStorageError = useCallback(() => setStorageError(null), []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      const { state: loaded, warning } = loadStudioState();
      setState(loaded);
      if (loaded.projects[0]) {
        setActiveProjectId(loaded.projects[0].id);
      }
      if (warning) {
        setStorageError(warning);
      }
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const commit = useCallback((updater: (prev: StudioState) => StudioState) => {
    setState((prev) => {
      const next = {
        ...updater(prev),
        lastSavedAt: new Date().toISOString(),
      };
      const err = saveStudioState(next);
      if (err) {
        setStorageError(err);
      }
      return next;
    });
  }, []);

  const addIdeas = useCallback(
    (ideas: ContentIdea[]) => {
      commit((prev) => ({
        ...prev,
        ideas: [...ideas, ...prev.ideas],
      }));
    },
    [commit]
  );

  const toggleSaveIdea = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        ideas: prev.ideas.map((idea) =>
          idea.id === id ? { ...idea, saved: !idea.saved } : idea
        ),
      }));
    },
    [commit]
  );

  const deleteIdea = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        ideas: prev.ideas.filter((idea) => idea.id !== id),
      }));
    },
    [commit]
  );

  const clearUnsavedIdeas = useCallback(() => {
    commit((prev) => ({
      ...prev,
      ideas: prev.ideas.filter((idea) => idea.saved),
    }));
  }, [commit]);

  const createProject = useCallback(
    (
      partial: Omit<VideoProject, "id" | "createdAt" | "updatedAt" | "scenes" | "source"> & {
        scenes?: StoryboardScene[];
      }
    ): VideoProject => {
      const now = new Date().toISOString();
      const project: VideoProject = {
        ...partial,
        id: createId("proj"),
        scenes: partial.scenes ?? [],
        createdAt: now,
        updatedAt: now,
        source: "user",
      };
      commit((prev) => ({
        ...prev,
        projects: [project, ...prev.projects],
      }));
      setActiveProjectId(project.id);
      return project;
    },
    [commit]
  );

  const updateProject = useCallback(
    (id: string, patch: Partial<VideoProject>) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === id ? { ...p, ...patch, updatedAt: now } : p
        ),
      }));
    },
    [commit]
  );

  const deleteProject = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        projects: prev.projects.filter((p) => p.id !== id),
        queue: prev.queue.filter((q) => q.projectId !== id),
      }));
      setActiveProjectId((curr) => (curr === id ? null : curr));
    },
    [commit]
  );

  const duplicateProject = useCallback(
    (id: string): VideoProject | null => {
      const source = state.projects.find((p) => p.id === id);
      if (!source) return null;
      const now = new Date().toISOString();
      const copy: VideoProject = {
        ...source,
        id: createId("proj"),
        title: `${source.title} (Copy)`,
        scenes: source.scenes.map((s) => ({ ...s, id: createId("scene") })),
        createdAt: now,
        updatedAt: now,
        source: "user",
      };
      commit((prev) => ({
        ...prev,
        projects: [copy, ...prev.projects],
      }));
      return copy;
    },
    [commit, state.projects]
  );

  const attachScriptToProject = useCallback(
    (projectId: string, script: ScriptData) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                script,
                language: script.language,
                platform: script.platform,
                durationSeconds: script.durationSeconds,
                status: p.scenes.length > 0 ? p.status : "scripted",
                updatedAt: now,
              }
            : p
        ),
      }));
    },
    [commit]
  );

  const updateProjectScenes = useCallback(
    (projectId: string, scenes: StoryboardScene[]) => {
      const now = new Date().toISOString();
      const renumbered = scenes.map((scene, idx) => ({
        ...scene,
        sceneNumber: idx + 1,
      }));
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                scenes: renumbered,
                status:
                  renumbered.length > 0 && (p.status === "idea" || p.status === "scripted")
                    ? "storyboarded"
                    : p.status,
                updatedAt: now,
              }
            : p
        ),
      }));
    },
    [commit]
  );

  const attachCaptionsToProject = useCallback(
    (projectId: string, captions: CaptionPack) => {
      const now = new Date().toISOString();
      commit((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                captions,
                status: p.scenes.length > 0 && p.status === "storyboarded" ? "ready" : p.status,
                updatedAt: now,
              }
            : p
        ),
      }));
    },
    [commit]
  );

  const addQueueItem = useCallback(
    (item: Omit<QueueItem, "id" | "createdAt">): QueueItem => {
      const entry: QueueItem = {
        ...item,
        id: createId("queue"),
        createdAt: new Date().toISOString(),
      };
      commit((prev) => ({
        ...prev,
        queue: [entry, ...prev.queue],
        projects: prev.projects.map((p) =>
          p.id === item.projectId ? { ...p, status: "queued-demo", updatedAt: entry.createdAt } : p
        ),
      }));
      return entry;
    },
    [commit]
  );

  const updateQueueStatus = useCallback(
    (id: string, status: QueueStatus) => {
      commit((prev) => ({
        ...prev,
        queue: prev.queue.map((q) => (q.id === id ? { ...q, status } : q)),
      }));
    },
    [commit]
  );

  const updateQueueItem = useCallback(
    (id: string, patch: Partial<QueueItem>) => {
      commit((prev) => ({
        ...prev,
        queue: prev.queue.map((q) => (q.id === id ? { ...q, ...patch } : q)),
      }));
    },
    [commit]
  );

  const deleteQueueItem = useCallback(
    (id: string) => {
      commit((prev) => ({
        ...prev,
        queue: prev.queue.filter((q) => q.id !== id),
      }));
    },
    [commit]
  );

  const updateIntegration = useCallback(
    (platform: "youtube" | "tiktok", patch: Partial<IntegrationConfig>) => {
      commit((prev) => ({
        ...prev,
        integrations: {
          ...prev.integrations,
          [platform]: {
            ...prev.integrations[platform],
            ...patch,
          },
        },
      }));
    },
    [commit]
  );

  const updatePreferences = useCallback(
    (patch: Partial<StudioPreferences>) => {
      commit((prev) => ({
        ...prev,
        preferences: {
          ...prev.preferences,
          ...patch,
        },
      }));
    },
    [commit]
  );

  const exportWorkspaceJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importWorkspaceJson = useCallback(
    (raw: string): { ok: boolean; error?: string } => {
      const result = parseImportedState(raw);
      if (result.error || !result.state) {
        return { ok: false, error: result.error ?? "Invalid backup file." };
      }
      const next = result.state;
      setState(next);
      const err = saveStudioState(next);
      if (err) setStorageError(err);
      if (next.projects[0]) setActiveProjectId(next.projects[0].id);
      return { ok: true };
    },
    []
  );

  const resetWorkspace = useCallback(() => {
    const seed = createSeedState();
    setState(seed);
    const err = saveStudioState(seed);
    if (err) setStorageError(err);
    setActiveProjectId(seed.projects[0]?.id ?? null);
  }, []);

  const clearAllData = useCallback(() => {
    commit((prev) => ({
      ...prev,
      ideas: [],
      projects: [],
      queue: [],
    }));
    setActiveProjectId(null);
  }, [commit]);

  const value = useMemo<StudioContextValue>(
    () => ({
      state,
      hydrated,
      storageError,
      dismissStorageError,
      activeProjectId,
      setActiveProjectId,
      draftScriptSeed,
      setDraftScriptSeed,
      toasts,
      pushToast,
      dismissToast,
      addIdeas,
      toggleSaveIdea,
      deleteIdea,
      clearUnsavedIdeas,
      createProject,
      updateProject,
      deleteProject,
      duplicateProject,
      attachScriptToProject,
      updateProjectScenes,
      attachCaptionsToProject,
      addQueueItem,
      updateQueueStatus,
      updateQueueItem,
      deleteQueueItem,
      updateIntegration,
      updatePreferences,
      exportWorkspaceJson,
      importWorkspaceJson,
      resetWorkspace,
      clearAllData,
    }),
    [
      state,
      hydrated,
      storageError,
      dismissStorageError,
      activeProjectId,
      draftScriptSeed,
      toasts,
      pushToast,
      dismissToast,
      addIdeas,
      toggleSaveIdea,
      deleteIdea,
      clearUnsavedIdeas,
      createProject,
      updateProject,
      deleteProject,
      duplicateProject,
      attachScriptToProject,
      updateProjectScenes,
      attachCaptionsToProject,
      addQueueItem,
      updateQueueStatus,
      updateQueueItem,
      deleteQueueItem,
      updateIntegration,
      updatePreferences,
      exportWorkspaceJson,
      importWorkspaceJson,
      resetWorkspace,
      clearAllData,
    ]
  );

  return <StudioContext.Provider value={value}>{children}</StudioContext.Provider>;
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio must be used inside StudioProvider");
  }
  return ctx;
}
