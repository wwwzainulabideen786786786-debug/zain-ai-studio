export type Language = "en" | "ur" | "roman-ur";

export type Platform = "youtube-shorts" | "tiktok" | "both";

export type SinglePlatform = "youtube-shorts" | "tiktok";

export type VideoFormat =
  | "tutorial"
  | "listicle"
  | "story"
  | "myth-bust"
  | "comparison"
  | "tips";

export type HookStyle = "curiosity" | "bold-claim" | "story" | "mistake";

export type ScriptTone =
  | "energetic"
  | "educational"
  | "cinematic"
  | "conversational";

export type DurationSeconds = 15 | 30 | 45 | 60;

export type ProjectStatus =
  | "idea"
  | "scripted"
  | "storyboarded"
  | "ready"
  | "queued-demo";

export type QueueStatus = "draft" | "scheduled-demo" | "simulated-ready";

export interface ContentIdea {
  id: string;
  title: string;
  hook: string;
  angle: string;
  niche: string;
  platform: Platform;
  language: Language;
  format: VideoFormat;
  estimatedDuration: DurationSeconds;
  cta: string;
  saved: boolean;
  createdAt: string;
  source: "seed" | "local-template";
}

export interface ScriptBeat {
  id: string;
  label: string;
  timeRange: string;
  text: string;
}

export interface ScriptData {
  topic: string;
  language: Language;
  platform: Platform;
  hookStyle: HookStyle;
  tone: ScriptTone;
  durationSeconds: DurationSeconds;
  hook: string;
  beats: ScriptBeat[];
  cta: string;
  fullNarration: string;
  pacingNote: string;
  variation: number;
  updatedAt: string;
}

export interface StoryboardScene {
  id: string;
  sceneNumber: number;
  title: string;
  durationSeconds: number;
  visualPrompt: string;
  cameraCue: string;
  onScreenText: string;
  narration: string;
}

export interface CaptionPack {
  language: Language;
  platform: Platform;
  youtubeTitle: string;
  youtubeDescription: string;
  tiktokCaption: string;
  pinnedComment: string;
  srtPreview: string;
  hashtags: {
    broad: string[];
    niche: string[];
    regionLanguage: string[];
  };
  updatedAt: string;
}

export interface VideoProject {
  id: string;
  title: string;
  niche: string;
  platform: Platform;
  language: Language;
  status: ProjectStatus;
  durationSeconds: DurationSeconds;
  notes: string;
  script?: ScriptData;
  scenes: StoryboardScene[];
  captions?: CaptionPack;
  createdAt: string;
  updatedAt: string;
  source: "seed" | "user";
}

export interface QueueItem {
  id: string;
  projectId: string;
  projectTitle: string;
  platform: SinglePlatform;
  language: Language;
  scheduledFor: string; // ISO string or YYYY-MM-DDTHH:mm
  privacy: "private" | "unlisted" | "public-demo";
  status: QueueStatus;
  notes: string;
  createdAt: string;
}

export interface IntegrationConfig {
  demoModePreview: boolean;
  channelName: string;
  handle: string;
  defaultPrivacy: "private" | "unlisted";
  defaultCategory: string;
  notes: string;
}

export interface StudioIntegrations {
  youtube: IntegrationConfig;
  tiktok: IntegrationConfig;
}

export interface StudioPreferences {
  defaultLanguage: Language;
  defaultPlatform: Platform;
  defaultNiche: string;
  defaultDuration: DurationSeconds;
  creatorName: string;
}

export interface StudioState {
  version: number;
  ideas: ContentIdea[];
  projects: VideoProject[];
  queue: QueueItem[];
  integrations: StudioIntegrations;
  preferences: StudioPreferences;
  lastSavedAt: string;
}

export interface DraftScriptSeed {
  topic: string;
  niche?: string;
  language?: Language;
  platform?: Platform;
  durationSeconds?: DurationSeconds;
  projectId?: string;
}
