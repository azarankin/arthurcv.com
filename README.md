# Arthur Zarankin — C++, CUDA, Computer Vision & Edge AI Portfolio

Personal engineering portfolio and interactive CV for **Arthur Zarankin** — C++20, CUDA, TensorRT, NVIDIA DeepStream, Computer Vision, Edge AI, and Autonomous Systems Engineer.

Live site: [https://arthurcv.com](https://arthurcv.com)

> **Architecture & Maintenance Visual Guide**: Open [docs/architecture-guide.html](docs/architecture-guide.html) locally in any browser for interactive SVG system flowcharts, Pre-Expand & Modal GPU isolation diagrams, a complete file map, and step-by-step maintenance playbooks.

---

## Tech Stack

- **Core**: [Vite 8](https://vite.dev/), **React 19**, **TypeScript** (strict mode with `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`), **Tailwind CSS v4** (`@tailwindcss/vite`)
- **UI & Motion**: **Framer Motion** (`AnimatePresence` view transitions), **Lucide React** icons, **React Markdown** for structured engineering write-ups
- **Content Pipeline**: Static bilingual Markdown files (`src/content/projects/*.md`) loaded eagerly via Vite `import.meta.glob`, parsed with a zero-dependency browser Frontmatter parser (`src/hooks/useProjects.ts`), and sorted **descending (`07 → 01`)** so newer numbered projects (`08-`, `09-`, ...) appear first automatically.
- **Quality & Deployment**: **oxlint** static analysis, TypeScript type-checking (`tsc -b`), and GitHub Pages custom-domain deployment (`public/CNAME`)

---

## Core Architecture & Features

### 1. Bilingual RTL/LTR Support & Dynamic SEO
- Seamless toggling between **Hebrew (`dir="rtl"`, `lang="he"`)** and **English (`dir="ltr"`, `lang="en"`)** persisted in `localStorage` (`arthurcv-lang`).
- Pre-paint `<head>` bootstrap script in `index.html` applies saved language, direction, and theme before first paint to eliminate **FOUC**.
- Static SEO, Open Graph, Twitter Card, and Schema.org JSON-LD metadata in `index.html`, paired with live synchronization of `document.title`, `description`, `keywords`, `og:title`, `og:description`, `og:locale`, and `twitter:*` tags via `useLanguage.ts` on language switch.

### 2. Light & Dark Theme System
- Class-based Light/Dark theming persisted under `arthurcv-theme` with zero-FOUC initialization.
- High-contrast **Ice-Blue / Sky / Emerald** light palette and **Deep Navy / Cyan / Emerald** dark palette centralized in `src/styles/ui.ts`.

### 3. Bidirectional Pre-Expand & Handoff Project Feed
- Managed by a deterministic scroll state machine in `src/hooks/useProjectTransition.ts`:
  - Only the active project is expanded at rest while remaining projects display as compact cards synchronized with the sticky horizontal `ProjectCarousel`.
  - Scrolling past 50% of the active project (downward or upward) **pre-expands** the adjacent project seamlessly, compensating scroll offset synchronously in `useLayoutEffect` (with `overflow-anchor: none`) for **0px visual jump**.
  - Clicking a card in the carousel engages a transition lock for smooth navigation.
  - Animated GIFs (`mediaType: 'gif'`) mount in the DOM strictly when a card is `active` or `pre-expanded` with `loading="lazy"` and `decoding="async"`.

### 4. GPU-Isolated Unified Media Modal (`MediaModalViewer.tsx`)
- Rendered via `ReactDOM.createPortal` directly into `document.body` with opaque backdrop and scroll locking (`scrollbar-gutter: stable` + locked `scrollY`).
- Applies `invisible pointer-events-none select-none` and `inert` to the main app shell while open to eliminate GPU compositor flicker over sticky SVG cards while preserving exact scroll position (`0.00px` delta on close via backdrop click, `X` button, or `Escape`).
- Supports four project media types:
  - **`pdf`**: Built-in architecture brief viewer with bilingual (`he`/`en`) selector buttons and download action.
  - **`youtube`**: Clean `ProjectVideoFacade` thumbnail in the project card (zero preloaded iframe) opening a custom `CleanYouTubePlayer` powered by the **YouTube IFrame Player API** (`controls: 0`, `pointer-events-none`, custom Play/Pause overlay and bottom Seek Bar).
  - **`gif`**: Direct conditional 16:9 engineering simulation preview with click-to-enlarge modal view.
  - **`app`**: Embedded interactive **WebAssembly / Emscripten / Dear ImGui** runner (`iframe` when `appUrl` is configured, or a ready-for-deployment WebAssembly Sandbox view when empty).

---

## Project Structure

```text
arthurcv.com/
├── index.html                          # Static SEO, Open Graph, JSON-LD, FOUC bootstrap
├── docs/
│   └── architecture-guide.html         # Standalone visual architecture & maintenance guide (outside public/)
├── public/
│   ├── CNAME                           # Custom domain (arthurcv.com)
│   ├── avatar.png                      # Top navbar personal/brand avatar (with AZ SVG fallback)
│   ├── Arthur_Zarankin_CV.pdf          # Downloadable CV PDF
│   ├── gifs/                           # Engineering simulation GIF demos
│   ├── pdfs/                           # Bilingual architecture brief PDFs (RTL HE / LTR EN)
│   ├── social/                         # Pre-rendered Open Graph / Twitter PNG cards
│   └── thumbnails/                     # 16:9 dark-tech SVG architecture diagrams
└── src/
    ├── App.tsx                         # Top-level view state (projects / cv / contact) & modal lock
    ├── index.css                       # Tailwind v4 theme, fonts, scrollbar-gutter, overflow-anchor
    ├── config/site.ts                  # Profile links, storage keys, footer tech stack
    ├── styles/ui.ts                    # Shared Tailwind design tokens
    ├── i18n/translations.ts            # Full HE/EN dictionaries & bilingual SEO metadata
    ├── hooks/
    │   ├── useLanguage.ts              # RTL/LTR persistence + dynamic SEO meta sync
    │   ├── useTheme.ts                 # Light/Dark persistence
    │   ├── useProjects.ts              # Frontmatter parser & localized project loader
    │   └── useProjectTransition.ts     # Bidirectional Pre-Expand & Handoff scroll state machine
    ├── components/
    │   ├── Hero.tsx                    # Top navbar with avatar, view switches, lang & theme toggles
    │   ├── ProjectCarousel.tsx         # Sticky RTL/LTR horizontal project strip
    │   ├── ProjectStage.tsx            # Expandable feed & floating 16:9 media views
    │   ├── MediaModalViewer.tsx        # Unified portal lightbox (PDF / YouTube / GIF / App)
    │   ├── CleanYouTubePlayer.tsx      # Custom YouTube IFrame Player API controller
    │   ├── InteractiveCV.tsx           # Bilingual interactive resume view
    │   ├── ContactView.tsx             # Direct contact view (email, copy, phone, profiles)
    │   └── shared/UiPrimitives.tsx     # Shared SubViewHeader, media frames, tags, link buttons
    └── content/projects/
        ├── 01-metropolis-tracking.md
        ├── 02-rosmaster-voice-agent.md
        ├── 03-agentic-code-optimizer.md
        ├── 04-enterprise-n8n-automation.md
        ├── 05-uav-flight-simulation.md
        ├── 06-arthurcam-iot-node.md
        └── 07-imgui-vision-inspector.md
```

---

## Local Development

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

---

## Adding Projects or Media

### Adding a New Project (Appears First Automatically)
Create a numbered Markdown file in `src/content/projects/` with the next sequential number (for example `08-new-project.md` and `order: 8`). Because `src/hooks/useProjects.ts` sorts projects **descending** (`08 → 07 → ... → 01`), the new project automatically appears first in both the carousel and feed without renaming existing files. Separate the Hebrew and English Markdown bodies with a standalone `---EN---` line:

```markdown
---
order: 8
thumbnail: "/thumbnails/08-new-project.svg"
mediaType: "pdf" # Supported: "pdf" | "youtube" | "gif" | "app"
pdfHeUrl: "/pdfs/my-brief-he.pdf"
pdfEnUrl: "/pdfs/my-brief-en.pdf"
# youtubeId: "VIDEO_ID"              # Used when mediaType: "youtube"
# gifUrl: "/gifs/demo.gif"           # Used when mediaType: "gif"
# appUrl: "/apps/my-app/index.html"  # Used when mediaType: "app"
hardware: "NVIDIA Jetson Orin NX"
stack:
  - "C++20"
  - "CUDA"
  - "TensorRT"
githubUrl: "https://github.com/azarankin/"
title_he: "כותרת הפרויקט בעברית"
title_en: "Project Title in English"
subtitle_he: "תיאור תמציתי בעברית"
subtitle_en: "Concise engineering subtitle in English"
---

תוכן Markdown מלא בעברית...

---EN---

Full engineering Markdown content in English...
```

### Connecting a Future WebAssembly / Dear ImGui App
1. Place compiled Emscripten / WebGL2 static artifacts under `public/apps/imgui-inspector/` (including `index.html`, `.js`, and `.wasm`).
2. Set `appUrl: "/apps/imgui-inspector/index.html"` in `src/content/projects/07-imgui-vision-inspector.md`.
3. `MediaModalViewer` automatically switches from the ready-for-deployment Sandbox preview to the live interactive `<iframe>`.

### Updating the Top Navbar Avatar
Replace `public/avatar.png` with any square image — no code changes required. If the file is absent, `Hero.tsx` automatically renders an inline `AZ` SVG fallback.
