export type AnalyticsRange = "7d" | "30d" | "90d";

export interface TrendPoint {
  label: string;
  youtubeViews: number;
  tiktokViews: number;
  saves: number;
}

export interface DemoVideoMetric {
  id: string;
  title: string;
  platform: "YouTube Shorts" | "TikTok";
  language: "English" | "Urdu" | "Roman Urdu";
  views: number;
  avgWatchPct: number;
  likes: number;
  shares: number;
}

export const DEMO_ANALYTICS_DATA: Record<
  AnalyticsRange,
  {
    summary: {
      totalViews: number;
      avgRetentionPct: number;
      totalLikes: number;
      totalShares: number;
      deltaLabel: string;
    };
    trend: TrendPoint[];
    platformSplit: Array<{ name: string; value: number; fill: string }>;
    languageSplit: Array<{ name: string; views: number; avgRetention: number }>;
    topVideos: DemoVideoMetric[];
  }
> = {
  "7d": {
    summary: {
      totalViews: 18420,
      avgRetentionPct: 71.4,
      totalLikes: 1940,
      totalShares: 312,
      deltaLabel: "+12.4% vs prior 7d (demo)",
    },
    trend: [
      { label: "Mon", youtubeViews: 1200, tiktokViews: 1480, saves: 54 },
      { label: "Tue", youtubeViews: 1640, tiktokViews: 1320, saves: 68 },
      { label: "Wed", youtubeViews: 1180, tiktokViews: 1790, saves: 72 },
      { label: "Thu", youtubeViews: 1920, tiktokViews: 2040, saves: 91 },
      { label: "Fri", youtubeViews: 1510, tiktokViews: 1420, saves: 61 },
      { label: "Sat", youtubeViews: 840, tiktokViews: 1020, saves: 39 },
      { label: "Sun", youtubeViews: 490, tiktokViews: 570, saves: 28 },
    ],
    platformSplit: [
      { name: "TikTok", value: 9640, fill: "#14b8a6" },
      { name: "YouTube Shorts", value: 8780, fill: "#f59e0b" },
    ],
    languageSplit: [
      { name: "Roman Urdu", views: 8920, avgRetention: 76 },
      { name: "English", views: 5840, avgRetention: 68 },
      { name: "Urdu", views: 3660, avgRetention: 70 },
    ],
    topVideos: [
      {
        id: "dv1",
        title: "Roman Urdu Hook Formula (Before vs After)",
        platform: "YouTube Shorts",
        language: "Roman Urdu",
        views: 5420,
        avgWatchPct: 79,
        likes: 612,
        shares: 104,
      },
      {
        id: "dv2",
        title: "3 Free Android Apps for Editing Shorts Faster",
        platform: "TikTok",
        language: "English",
        views: 4890,
        avgWatchPct: 72,
        likes: 534,
        shares: 89,
      },
      {
        id: "dv3",
        title: "موبائل سے ہفتے بھر کی اسکرپٹس",
        platform: "TikTok",
        language: "Urdu",
        views: 3180,
        avgWatchPct: 74,
        likes: 342,
        shares: 57,
      },
    ],
  },
  "30d": {
    summary: {
      totalViews: 74600,
      avgRetentionPct: 69.8,
      totalLikes: 7850,
      totalShares: 1290,
      deltaLabel: "+18.1% vs prior 30d (demo)",
    },
    trend: [
      { label: "Wk 1", youtubeViews: 6800, tiktokViews: 8400, saves: 290 },
      { label: "Wk 2", youtubeViews: 9100, tiktokViews: 10200, saves: 402 },
      { label: "Wk 3", youtubeViews: 8600, tiktokViews: 11400, saves: 438 },
      { label: "Wk 4", youtubeViews: 9700, tiktokViews: 10400, saves: 416 },
    ],
    platformSplit: [
      { name: "TikTok", value: 40400, fill: "#14b8a6" },
      { name: "YouTube Shorts", value: 34200, fill: "#f59e0b" },
    ],
    languageSplit: [
      { name: "Roman Urdu", views: 34200, avgRetention: 73 },
      { name: "English", views: 25100, avgRetention: 66 },
      { name: "Urdu", views: 15300, avgRetention: 69 },
    ],
    topVideos: [
      {
        id: "dv4",
        title: "Zero-Budget Phone Lighting Setup",
        platform: "TikTok",
        language: "Roman Urdu",
        views: 19400,
        avgWatchPct: 77,
        likes: 2140,
        shares: 412,
      },
      {
        id: "dv5",
        title: "Cut Dead Air in 60 Seconds",
        platform: "YouTube Shorts",
        language: "English",
        views: 16200,
        avgWatchPct: 71,
        likes: 1690,
        shares: 254,
      },
      {
        id: "dv6",
        title: "یوٹیوب شارٹس کی 3 عام غلطیاں",
        platform: "YouTube Shorts",
        language: "Urdu",
        views: 12100,
        avgWatchPct: 70,
        likes: 1180,
        shares: 198,
      },
      {
        id: "dv7",
        title: "Free Caption Safe-Zone Guide",
        platform: "TikTok",
        language: "English",
        views: 9800,
        avgWatchPct: 68,
        likes: 940,
        shares: 166,
      },
    ],
  },
  "90d": {
    summary: {
      totalViews: 218400,
      avgRetentionPct: 68.2,
      totalLikes: 22900,
      totalShares: 3840,
      deltaLabel: "+26.0% vs prior 90d (demo)",
    },
    trend: [
      { label: "Oct", youtubeViews: 28400, tiktokViews: 34100, saves: 1120 },
      { label: "Nov", youtubeViews: 32900, tiktokViews: 41600, saves: 1490 },
      { label: "Dec", youtubeViews: 37800, tiktokViews: 43600, saves: 1710 },
    ],
    platformSplit: [
      { name: "TikTok", value: 119300, fill: "#14b8a6" },
      { name: "YouTube Shorts", value: 99100, fill: "#f59e0b" },
    ],
    languageSplit: [
      { name: "Roman Urdu", views: 98400, avgRetention: 72 },
      { name: "English", views: 74600, avgRetention: 65 },
      { name: "Urdu", views: 45400, avgRetention: 67 },
    ],
    topVideos: [
      {
        id: "dv8",
        title: "Complete Android Creator Kit (Free)",
        platform: "TikTok",
        language: "Roman Urdu",
        views: 42300,
        avgWatchPct: 75,
        likes: 4720,
        shares: 920,
      },
      {
        id: "dv9",
        title: "1 Script -> 3 Shorts Template",
        platform: "YouTube Shorts",
        language: "English",
        views: 34800,
        avgWatchPct: 69,
        likes: 3410,
        shares: 590,
      },
      {
        id: "dv10",
        title: "موبائل سے آڈیو صاف کرنے کا طریقہ",
        platform: "YouTube Shorts",
        language: "Urdu",
        views: 26700,
        avgWatchPct: 71,
        likes: 2890,
        shares: 488,
      },
    ],
  },
};
