import type { StudioState } from "@/types/studio";
import { createSeedState } from "@/data/seed";

export const STORAGE_KEY = "zain_ai_studio_state_v1";

export interface LoadStorageResult {
  state: StudioState;
  warning: string | null;
}

function isValidStateShape(value: unknown): value is StudioState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<StudioState>;
  return (
    Array.isArray(candidate.ideas) &&
    Array.isArray(candidate.projects) &&
    Array.isArray(candidate.queue) &&
    typeof candidate.integrations === "object" &&
    candidate.integrations !== null &&
    typeof candidate.preferences === "object" &&
    candidate.preferences !== null
  );
}

export function loadStudioState(): LoadStorageResult {
  if (typeof window === "undefined") {
    return { state: createSeedState(), warning: null };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seed = createSeedState();
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
      return { state: seed, warning: null };
    }

    const parsed: unknown = JSON.parse(raw);
    if (!isValidStateShape(parsed)) {
      return {
        state: createSeedState(),
        warning:
          "Saved workspace format was invalid. Loaded starter sample data without overwriting until you save.",
      };
    }

    return { state: parsed, warning: null };
  } catch {
    return {
      state: createSeedState(),
      warning:
        "Could not read browser storage (possibly restricted or corrupted). Running with temporary sample data.",
    };
  }
}

export function saveStudioState(state: StudioState): string | null {
  if (typeof window === "undefined") return null;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    return null;
  } catch {
    return "Failed to save changes to browser localStorage (storage quota may be full or disabled).";
  }
}

export function parseImportedState(rawJson: string): {
  state?: StudioState;
  error?: string;
} {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!isValidStateShape(parsed)) {
      return {
        error: "Invalid backup JSON. Expected Zain AI Studio workspace fields (ideas, projects, queue, integrations, preferences).",
      };
    }
    return {
      state: {
        ...parsed,
        version: 1,
        lastSavedAt: new Date().toISOString(),
      },
    };
  } catch {
    return { error: "Could not parse JSON file. Make sure the file is valid JSON." };
  }
}
