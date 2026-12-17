# Arthur Zarankin — C++, CUDA, Computer Vision & Edge AI Portfolio

Personal engineering portfolio and interactive CV for **Arthur Zarankin** — C++20, CUDA, TensorRT, NVIDIA DeepStream, Computer Vision, Edge AI, and Autonomous Systems Engineer.

Live site: [https://arthurcv.com](https://arthurcv.com)

> **Architecture & Maintenance Visual Guides**: Open [public/docs/architecture-guide-en.html](public/docs/architecture-guide-en.html) (English) or [public/docs/architecture-guide-he.html](public/docs/architecture-guide-he.html) (Hebrew) locally in any browser for system diagrams, complete file maps, routing specs, and maintenance runbooks.

---

## Tech Stack

- **Core**: [Vite 8](https://vite.dev/), **React 19**, **TypeScript 7** (strict mode), **Tailwind CSS v4** (`@tailwindcss/vite`)
- **UI & Motion**: **Framer Motion** (`AnimatePresence` view transitions), **Lucide React** icons, **React Markdown** for bilingual engineering write-ups
- **Content Pipeline**: Static bilingual Markdown files (`src/content/*.md`) loaded eagerly via Vite `import.meta.glob`, parsed and cached per language by `src/hooks/useProjects.ts`, and sorted **descending (`07 → 01`)** so newer numbered projects (`08-`, `09-`, ...) appear first automatically
- **Quality & Deployment**: **oxlint** (0 warnings, 0 errors), TypeScript (`tsc --noEmit` / `tsc -b`), and **Railway** static SPA hosting (`base: '/'`, `public/_redirects`, `public/404.html`)

---

## Core Architecture & Features

### 1. Clean Bilingual Routing & Lowercase Normalization
- **Root Lowercase Normalization (`LowercaseRedirect.tsx`)**: Wraps `<App />` in `src/main.tsx` and normalizes `location.pathname` to `.toLowerCase()` via `window.history.replaceState` before language/route resolution while preserving `search` (query params) and `hash`.
- **Deterministic URL-First Hierarchy (`src/utils/urlRouting.ts`, `src/App.tsx`)**:
  - Explicit language prefixes (`/he/...`, `/en/...`) are the single source of truth and never overridden by `localStorage` or `navigator.language`.
  - Unprefixed project/media routes (`/<slug>`, `/<slug>/<media>`) read `readStoredLang('he')` and redirect immediately via `replaceState` to `/${storedLang}${pathname}`.
  - Root `/` restores the last saved language (`arthurcv-lang`) and active project (`arthurcv-active-project`) from `localStorage`; invalid paths rewrite to `/`.
  - **Deep-Link Pinning**: Direct URLs and `popstate` events pin the target project to index `0` in the carousel/sidebar (`pinnedSlug`) and focus its detail view without reshuffling cards during manual clicks.
- **Supported Routes**:
  - `/` | `/he` | `/en`
  - `/:lang/:projectSlug` | `/:projectSlug`
  - `/:uiLang/:projectSlug/:pdfLang/pdf` (separates UI language from PDF language; `/:uiLang/:projectSlug/pdf` defaults `pdfLang` to `uiLang`)
  - `/:uiLang/:projectSlug/:videoSlug` | `/:projectSlug/:videoSlug` (secondary YouTube videos, e.g., `video1`–`video3`)
  - `/:uiLang/:projectSlug/<media>` (global aliases: `pdf`/`guide`, `video`/`youtube`, `app`/`application`, `gif`/`simulation`, plus project-specific `aliases`)

### 2. Multi-Layout Responsive Architecture
- **Desktop (`>= 1024px`, `lg:`)**: Master-Detail Split View (`ProjectSidebar` + `ProjectDetailPane`) powered by `useDesktopSidebarNav`, `SidebarNavCapsule`, `SidebarProjectCard`, `useWindowFocus`, and `src/utils/sidebarGeometry.ts`. Includes bidirectional 7%/93% visibility rules, edge Step-Through, Composite Widget single-`Tab` stop, and subtle window-blur accent indicators.
- **Mobile Portrait (`< 1024px`)**: Sticky horizontal `ProjectCarousel` paired with `ProjectStage` vertical feed (`useProjectTransition` bidirectional Pre-Expand & Handoff).
- **Mobile Landscape (`max-width: 1023px` and `orientation: landscape`)**: Two-column side-by-side layout in `src/index.css` (`clamp(185px, 28%, 250px)` vertical scrollable carousel + full-height scrollable article column, automatically mirrored in RTL/LTR).

### 3. Media Modal & Secondary YouTube Videos (`MediaModalViewer.tsx`, `CleanYouTubePlayer.tsx`)
- Rendered via `createPortal` into `document.body` (`z-[100]`, `max-height: 92dvh` in mobile landscape) while isolating the background shell with `invisible pointer-events-none select-none` and `inert`.
- Supports **`pdf`**, **`youtube`**, **`gif`**, and **`app`** (Emscripten/WebAssembly iframe or sandbox preview).
- **Secondary Videos (`secondaryVideos`, max 3 items)**: Projects such as `code_optimizer` can define up to 3 secondary YouTube videos rendered as a compact 3-column button row beneath the primary PDF buttons without replacing the PDF preview card.
- **Universal In-Site Autoplay Tracking**: Any in-site click on a video button or internal media link sets `sessionStorage.allowVideoAutoplay = '1'`, which `CleanYouTubePlayer` consumes and clears on mount to load `https://www.youtube.com/embed/${youtubeId}?autoplay=1&enablejsapi=1`; direct URL loads or refreshes load paused (`?autoplay=0&enablejsapi=1`), with no `mute=1` or `sandbox` attribute.

### 4. Soft Dim Slate (`dark`) & Cool Slate (`light`) Themes
- Default theme is `dark` (`arthurcv-theme`), toggled via a 2-state header switch and defined with Tailwind v4 `@theme` surface tokens in `src/index.css` and `src/config/ui-dynamic-style.ts`.

---

## Project Structure

```text
arthurcv.com/
├── index.html                          # Static SEO, Open Graph, Twitter Cards, Schema.org JSON-LD
├── vite.config.ts                      # Vite config with base: '/' for Railway SPA routing
├── public/
│   ├── _redirects                      # Railway SPA rewrite rule: /* /index.html 200
│   ├── 404.html                        # Static fallback metadata & immediate redirect to https://arthurcv.com/
│   ├── avatar.webp                     # Optimized 256x256 navbar avatar (with AZ SVG fallback)
│   ├── docs/
│   │   ├── architecture-guide-en.html  # Standalone English architecture & maintenance guide
│   │   ├── architecture-guide-he.html  # Standalone Hebrew architecture & maintenance guide
│   │   └── logs/YYYY-MM-DD_HH-MM.md    # Per-action timestamped agent activity logs
│   ├── pdfs/                           # Bilingual PDFs (C_Processes_HE/EN.pdf) & Arthur_Zarankin_CV.pdf
│   ├── social/                         # Optimized WebP Open Graph / Twitter cards
│   └── images/                         # Project thumbnails & high-res avatar (processes.webp, avatar_big.jpg)
└── src/
    ├── main.tsx                        # Root mount wrapped in LowercaseRedirect
    ├── App.tsx                         # Route state, history sync, global click autoplay tracking, modal shell
    ├── index.css                       # Tailwind v4 @theme tokens, :root vars, mobile landscape grid rules
    ├── config/
    │   ├── navigation.ts               # NAV_CONFIG thresholds, timings, and desktopBreakpointPx (1024)
    │   ├── site.ts                     # Profile links, localStorage keys, footer tech stack
    │   ├── translations.ts             # Full HE/EN dictionaries & bilingual SEO metadata
    │   └── ui-dynamic-style.ts         # Shared UI_CLASSES tokens
    ├── utils/
    │   ├── sidebarGeometry.ts          # Pure visibility, edge candidate, and scroll-into-view helpers
    │   └── urlRouting.ts               # Clean-URL parser, media/secondary-video resolver, storage helpers
    ├── hooks/
    │   ├── useDesktopSidebarNav.ts     # Desktop sidebar state machine (7%/93%, Step-Through, keyboard)
    │   ├── useIsDesktop.ts             # matchMedia hook synced with NAV_CONFIG.desktopBreakpointPx
    │   ├── useLanguage.ts              # Deterministic URL-driven lang/dir + SEO meta sync
    │   ├── useProjectTransition.ts     # Mobile Pre-Expand & Handoff scroll state machine
    │   ├── useProjects.ts              # Cached Markdown Frontmatter parser, max-3 secondaryVideos validation
    │   ├── useTheme.ts                 # Dark-default 2-state theme persistence
    │   └── useWindowFocus.ts           # Window blur/focus cleanup & subtle indicator state
    ├── components/
    │   ├── LowercaseRedirect.tsx       # Root lowercase pathname normalizer preserving search & hash
    │   ├── Navbar.tsx                  # Top navbar with WebP avatar, view switches, lang & theme toggles
    │   ├── ProjectStage.tsx            # Responsive split-view / mobile feed + ProjectMediaView
    │   ├── ProjectSidebar.tsx          # Desktop master sidebar container
    │   ├── SidebarNavCapsule.tsx       # Top/bottom tri-button control capsule [ ▲ | • | ▼ ]
    │   ├── SidebarProjectCard.tsx      # Sidebar card with soft sky-blue hover & active/blur states
    │   ├── ProjectDetailPane.tsx       # Desktop central detail pane with independent scroll
    │   ├── ProjectCarousel.tsx         # Mobile portrait horizontal / landscape vertical carousel
    │   ├── MediaModalViewer.tsx        # Unified portal modal (PDF / YouTube / GIF / App)
    │   ├── CleanYouTubePlayer.tsx      # Standard unmuted youtube.com embed with autoplay tracking
    │   ├── InteractiveCV.tsx           # Bilingual interactive resume view
    │   ├── ContactView.tsx             # Direct contact view (email, copy, phone, profiles)
    │   ├── LinkedInIcon.tsx            # Inline LinkedIn SVG icon
    │   └── shared/UiPrimitives.tsx     # SubViewHeader, TechTagList, media frames, link buttons
    └── content/                        # Bilingual Markdown project files (e.g. 10_processes.md) with unique slugs
```

---

## Local Development & Deployment

```bash
# Install dependencies
npm install

# Start local Vite dev server (http://localhost:5173)
npm run dev

# Type-check, lint, and build production bundle
npx tsc --noEmit
npm run lint
npm run build

# Preview production build locally
npm run preview
```

### Railway Static SPA Deployment
- `vite.config.ts` sets `base: '/'` so nested routes (e.g., `/he/code_optimizer/en/pdf`) always resolve `/assets/*` from root.
- `public/_redirects` contains `/* /index.html 200` so Railway serves `index.html` with HTTP 200 for all client routes.
- `public/404.html` preserves Open Graph / Twitter metadata and redirects immediately to `https://arthurcv.com/`.
