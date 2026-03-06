# Development Documentation

## Roadmap

### 🎯 Vision
A smart personal knowledge management system combining anime tracking, journaling, web scraping, and AI to make recording interesting and meaningful.

### 📋 Feature Checklist

#### ✅ Completed
- **Precise Watch History System** (P0) - 2026-02-05
  - Independent DB for watch time per episode; Dashboard charts based on real data; Batch entry support.
- **UI Minimalism Refactor** (P1) - 2026-02-05
  - Removed Emojis globally; Text & Color oriented design; Collapsible forms.
- **Shopping List** (P1) - 2026-02-05
  - Shopping records, purchased status, purchase time.
- **Membership Records** (P1) - 2026-02-05
  - Subscription records, countdowns, reminders.
- **Project Infrastructure** (P0) - 2026-02-04
  - Next.js + TypeScript + Tailwind CSS.
- **AI Natural Language Entry** (P1) - 2026-02-05
  - Batch entry/update via natural language commands (e.g., "Watched Chainsaw Man ep 10").
- **AI Personal Recommendation** (P1) - 2026-02-05
  - Real-time background recommendation generation based on watch list.

#### 📝 Planned

##### Core
- **Roadmap System** (P1) - View and manage development progress in-app.

##### Scrapers
- **Bilibili Anime Update Scraper** (P1) - Auto-fetch updates for watching list.
- **Douban/MAL Sync** (P2) - Sync scores and comments.

##### AI Enhanced
- **Smart Association Discovery** (P2) - AI discovers connections between records.
- **Auto Weekly/Monthly Reports** (P2) - AI summaries.
- **Smart Recommendation System** (P2) - Content recommendation based on history.

##### Visualization
- **Stats Dashboard** (P1) - Heatmaps, tag clouds.
- **Knowledge Graph** (P3) - 3D interactive graph.

##### Fun
- **Time Machine** (P2) - "On this day last year".
- **Achievement System** (P3) - Streaks, milestones.

---

## Changelog

### 2026-02-05

#### [21:50] Data Observatory & Smart Recs (v0.4.0)
- **Visualization Upgrade**: SVG Line charts for daily/monthly trends.
- **Smart Metadata**: Added Jikan (MAL) & Bangumi sources. Auto-fetch covers, fix titles.
- **AI Recommendations**: "Guess you like" based on DeepSeek. Hybrid strategy (API + LLM).

#### [21:10] Unified Activity Log
- Added `activity.json` / `activity` table.
- Log key actions: add/update/delete/progress.
- Dashboard "Recent Activity" based on logs.

#### [20:30] Core Upgrade (v0.3.0)
*Note: Log mentions moving to JSON DB, but codebase reflects MySQL.*
- **AI Integration**: DeepSeek for metadata.
- **UI Rewrite**: Immersive Card UI for anime.

#### [16:45] UI Minimalism (v0.2.0)
- Removed Emojis, adopted text/color style.
- Collapsible forms.

#### [14:30] Life Management Modules
- Added Memberships and Shopping modules.

#### [11:00] Experience Optimization
- Date forms default to today.

### 2026-02-04
- Initial MySQL setup (`lib/env.ts`, `lib/db.ts`).
- Health check API.
- Fixed SidebarLayout.
- Added Diary module.

## Archive: Resolved Bugs
- **SidebarLayout JSX Error** (2026-02-04): Fixed syntax error in sidebar component.
