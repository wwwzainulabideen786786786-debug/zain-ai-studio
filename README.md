# Zain AI Studio (MVP)

A responsive, mobile-first dark-themed dashboard for planning **YouTube Shorts** and **TikTok** content in **English**, **Urdu (RTL)**, and **Roman Urdu** — built with zero paid APIs and zero required API keys.

## What Is Real vs. Demo in This MVP

To stay 100% honest and zero-budget:

| Feature | Status in MVP |
| :--- | :--- |
| **Video Projects, Ideas, Storyboards, Captions, Queue & Settings** | **Real local persistence** saved in your browser's `localStorage` (`zain_ai_studio_state_v1`), with JSON backup export/import. |
| **Content Ideas, Script Generator & Captions/Hashtags** | **Local Template Engine (Demo)** — runs deterministically offline in the browser with English, Urdu (RTL), and Roman Urdu templates. Does **not** call a paid LLM API. |
| **Publishing Queue** | **Demo Scheduler** — stores local planned dates/times and simulated statuses (`Draft`, `Scheduled (Demo)`, `Simulated Ready`). Does **not** upload to YouTube or TikTok. |
| **Analytics Dashboard** | **Demo Dataset** — illustrative synthetic sample charts (`7d`, `30d`, `90d`) clearly labelled as demo data. |
| **YouTube & TikTok Integrations** | **Not Connected** — displays required OAuth scopes and lets you save local channel labels/defaults without asking for secrets in the browser. |

## Tech Stack (100% Free)

- **Next.js** (App Router) + **TypeScript**
- **Tailwind CSS**
- **lucide-react** (icons)
- **recharts** (responsive charts)
- **next/font/google** (`Inter`, `Space Grotesk`, `Noto Sans Arabic` for clean Urdu rendering)

## Pages Included

- `/` — **Overview Dashboard**: Real local project counts, demo 7d view summary, workflow shortcuts, recent projects, upcoming queue.
- `/ideas` — **Content Ideas**: Niche/keyword/language/format local generator, save/filter ideas, send directly to Script Generator or Projects.
- `/scripts` — **Script Generator**: English, Roman Urdu, and Urdu (RTL) scripts with hook style, tone, duration (`15s`/`30s`/`45s`/`60s`), editable narration, word/read-time estimate, and one-click Storyboard handoff.
- `/storyboard` — **Video Storyboard**: Shot-by-shot scene cards with visual prompts, camera cues, on-screen text, narration (RTL-aware), duration meter, reordering, and auto-build from script.
- `/captions` — **Captions & Hashtags**: YouTube Shorts title/description, TikTok caption, pinned comment, tiered hashtags, and `.SRT` caption timing preview.
- `/projects` — **Video Projects Library**: Search, filter, create, inspect, duplicate, delete, JSON export, and push to demo queue.
- `/queue` — **Publishing Queue**: Add local demo schedule slots, filter statuses, and advance items through simulated planning states.
- `/analytics` — **Analytics Dashboard (Demo)**: Range switcher (`7d`/`30d`/`90d`), area/pie/bar charts, top sample videos table, plus interactive empty/error state previews.
- `/settings` — **Integrations & Settings**: Honest YouTube/TikTok OAuth checklists, default language/platform/niche preferences, JSON backup export/import, sample restore, and clear-all controls.

## Local Setup

Requirements: **Node.js 20+** and **npm**.

```bash
cd zain-ai-studio
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

### Production Check

```bash
npm run lint
npm run build
npm run start
```

## Free Deployment Options

### Option 1: Vercel (Hobby — Free)
1. Push `zain-ai-studio` to a GitHub repository.
2. Go to [vercel.com](https://vercel.com), sign in with GitHub, and click **Add New Project**.
3. Select the repository (if placed inside a subfolder, set **Root Directory** to `zain-ai-studio`).
4. Keep the default Next.js build settings (`npm run build`) and click **Deploy**.
5. No environment variables are required for this MVP.

### Option 2: Netlify (Free Starter)
1. Connect your GitHub repository in Netlify.
2. Use build command `npm run build` and install the official Next.js runtime (auto-detected by Netlify).
3. Deploy with zero environment variables required.

## Roadmap (Future Backend Milestones)
1. Add optional free-tier or BYOK LLM route handler (`/api/generate`) with server-side rate limiting.
2. Add authenticated cloud database sync (e.g., Supabase free tier) to sync projects across Android phone and desktop.
3. Implement official Google OAuth 2.0 + YouTube Data API v3 (private draft uploads first) and TikTok Content Posting API app review.
