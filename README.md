# ProfileCraft

> Your GitHub profile. Your identity.

An open-source, browser-based GitHub Profile README generator built with React, TypeScript, and Tailwind CSS. Compose clean, GitHub-compatible `README.md` files visually—no accounts, no backend, and no raw Markdown editing required.

[![License: MIT](https://img.shields.io/badge/License-MIT-9B8AFF.svg)](./LICENSE)
[![Built with React](https://img.shields.io/badge/React-18-719AFF.svg)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-5BA4F5.svg)](https://www.typescriptlang.org)

---

## What ProfileCraft Does

ProfileCraft helps developers design and export a clear, well-structured GitHub profile README (`<username>/<username>/README.md`). Instead of hand-coding HTML alignment tags, shields.io query strings, and Markdown tables, you edit visual sections in a three-panel workspace while inspecting both the live preview and exact generated GitHub-flavored Markdown.

Every theme uses only **GitHub-supported Markdown and SVG parameters**—no fake CSS or unsupported styles are injected into exported files.

---

## Key Features

- **Landing Page & Interactive Showcase:** Asymmetrical hero preview, interactive live theme switcher (`Preview` / `README.md`), accent overrides, badge styles, density toggles, and editorial feature walkthroughs.
- **Three-Panel Visual Workspace:**
  - **Left Sidebar (`240px`):** `Dashboard`, `My Profiles`, `Profile Builder`, `Theme Gallery`, `Components Library`, `Community Themes`, `Settings`, and repository link.
  - **Center Editor:** Editable identity header, introduction, Markdown-enabled About section, status badges, social links, searchable tech stack picker (16 languages & tools with distinct SVG icons), selected work/repositories, statistics & contribution graph options, and custom Markdown sections.
  - **Right Live Preview:** Instant rendered preview using a safe custom Markdown parser (no `dangerouslySetInnerHTML`), `Raw` Markdown tab, `Desktop` / `Mobile (375px)` viewport switch, and `Copy MD` action.
- **Drag-and-Drop Reordering & History:** Reorder built-in and custom sections via drag-and-drop or keyboard/arrow buttons, toggle section visibility, and revert/reapply edits with a 50-step Undo/Redo stack (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`).
- **8 Built-In Themes + Custom Theme Creator:**
  - `Midnight`, `Aurora`, `Minimal`, `Terminal`, `Neon`, `Editorial`, `Monochrome`, and `Cyberpunk`
  - Category filters (`All`, `Dark`, `Light`, `Minimal`, `Neon`, `Editorial`, `Retro`, `Favorites`, `Custom`), search, favorites, and a live `Create Theme` modal with custom colors, banner artwork, header format, alignment, and shields style.
  - Each theme genuinely alters the exported Markdown (e.g., `capsule-render` SVG banners, fenced ```` ```bash ```` `$ whoami` headers, editorial `---` dividers, `<p align="center">`, `shields.io` styles, and SVG card hex colors).
- **Optional Public GitHub Profile Import:** Fetch real public profile metadata (`name`, `avatar`, `bio`, `location`, `company`, `blog`, `public_repos`, `followers`, top non-fork repos, and detected languages) via the free unauthenticated GitHub REST API—with inline loading, empty, `404`, and rate-limit error states. Never mixes sample data into real fetched results.
- **Multi-Profile Local Storage:** Create, duplicate, rename, switch, delete, and back up drafts as JSON directly in your browser's `localStorage`.
- **One-Click Export:** Copy raw Markdown to clipboard or download `README.md` directly.

### Current Limitations (Free / Client-Only Scope)

- **Contribution graph preview:** GitHub's unauthenticated REST API does not expose annual contribution calendars. For fetched real accounts, the in-app grid is clearly labeled `(layout preview)`, while the exported `README.md` embeds the live `github-readme-activity-graph.vercel.app` SVG URL.
- **No direct GitHub push/commit:** ProfileCraft does not use OAuth or store tokens; copy or download `README.md` and commit it to your `<username>/<username>` repository.
- **External SVG services at render time on GitHub:** Exported Markdown references free community generators (`img.shields.io`, `capsule-render.vercel.app`, `github-readme-stats.vercel.app`, `github-readme-activity-graph.vercel.app`). Availability depends on those services.
- **GitHub API rate limits:** Unauthenticated requests are capped at 60 requests/hour per IP (each import uses 2 requests: user + repos).

---

## Screenshots

> Add real screenshots under `docs/screenshots/` before tagging your first public release.

| View | Preview |
| :--- | :--- |
| Landing Page & Hero | *Placeholder — add `docs/screenshots/hero.png`* |
| Three-Panel Profile Builder | *Placeholder — add `docs/screenshots/editor.png`* |
| Theme Gallery (8 Presets) | *Placeholder — add `docs/screenshots/theme-gallery.png`* |
| Mobile Preview & Responsive View | *Placeholder — add `docs/screenshots/mobile.png`* |

---

## Tech Stack

- **UI Framework:** React 18 + TypeScript 5.7
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS 3.4 + custom CSS tokens (`#0B0C10`, `#111319`, `#232630`, `#9B8AFF`, `#719AFF`)
- **Typography:** Locally bundled Inter & JetBrains Mono (`@fontsource/inter`, `@fontsource/jetbrains-mono`)
- **Icons:** Lucide React + custom inline SVG tech icons & theme header banners
- **Persistence:** Browser `localStorage` (no backend, database, analytics, or paid APIs)

---

## Installation & Local Development

### Prerequisites

- [Node.js](https://nodejs.org/) 18+ (tested with Node 24)
- `npm` 9+

### Setup

1. Clone the repository (update the URL once you publish your fork/repo):

   ```bash
   git clone https://github.com/profilecraft/profilecraft.git
   cd profilecraft
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Start the local development server:

   ```bash
   npm run dev
   ```

   Open the local URL printed in your terminal (typically `http://localhost:5173`).

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start Vite development server with hot reload |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Type-check and create production bundle in `dist/` |
| `npm run preview` | Serve the production `dist/` bundle locally |

---

## Configuration

Update repository metadata, clone command, and issue links in one place before publishing:

```text
src/config/site.ts
```

Change `repoSlug`, `repoUrl`, `issuesUrl`, `discussionsUrl`, and `cloneCommand` to match your GitHub repository.

---

## Project Structure

```text
├── .github/ISSUE_TEMPLATE/   # Bug report & feature request forms
├── src/
│   ├── components/
│   │   ├── builder/          # 3-panel workspace (sidebar, toolbar, editor, preview, views)
│   │   ├── gallery/          # Filterable Theme Gallery grid
│   │   ├── layout/           # Landing Navbar & Footer
│   │   ├── modals/           # Repo, Submit Theme, Create Theme, and Preview modals
│   │   ├── preview/          # README renderer, contribution grid, SVG theme banners
│   │   ├── sections/         # Landing page sections
│   │   └── ui/               # Reusable primitives (Button, Modal, CodeBlock, TechIcon, Toast)
│   ├── config/site.ts        # Repository & license constants
│   ├── data/                 # 8 themes, tech stack catalog, illustrative sample profiles
│   ├── hooks/                # LocalStorage workspace & theme library state + Undo/Redo
│   ├── lib/                  # GitHub REST client, Markdown generator, safe MD renderer, clipboard
│   └── types/                # TypeScript definitions
├── CONTRIBUTING.md
├── LICENSE
└── package.json
```

---

## Contributing

Contributions of all sizes are welcome—bug fixes, accessibility improvements, documentation updates, and new GitHub-compatible theme presets!

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) before opening a pull request, and use the issue templates in `.github/ISSUE_TEMPLATE/` for [bug reports](./.github/ISSUE_TEMPLATE/bug_report.yml) and [feature requests](./.github/ISSUE_TEMPLATE/feature_request.yml).

---

## Roadmap

Planned ideas for future releases (not yet implemented):

- [ ] JSON backup **import** inside Settings (JSON export is already implemented)
- [ ] Optional GitHub-native `<picture>` dark/light theme export toggle
- [ ] Self-hostable or configurable stats/banner endpoint URLs
- [ ] Optional authenticated GitHub GraphQL integration for real contribution calendars
- [ ] Direct `README.md` commit/PR export helper
- [ ] Additional community-contributed theme presets & automated screenshot CI

---

## 3D Model Attribution (Reality Mode)

ProfileCraft's lazy-loaded **Reality Mode** garage displays a local copy of the following CC BY-SA 4.0 3D asset (`public/models/porsche-911-carrera-4s.glb`):

- **Model:** `(FREE) Porsche 911 Carrera 4S`
- **Author:** [Karol Miklas](https://sketchfab.com/karolmiklas)
- **Source:** [Sketchfab](https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf)
- **License:** [CC BY-SA 4.0](http://creativecommons.org/licenses/by-sa/4.0/)

The original GLB metadata and textures are preserved unmodified inside the project. Under CC BY-SA 4.0, any redistributed adaptations of this 3D model asset must preserve attribution and be shared under the same license. See [`public/models/ATTRIBUTION.md`](./public/models/ATTRIBUTION.md) for full details.

ProfileCraft does not claim ownership of the Porsche name, vehicle design, crest, or related trademarks.

---

## License

ProfileCraft source code is released under the [MIT License](./LICENSE). Third-party 3D assets under `public/models/` remain governed by their respective licenses (CC BY-SA 4.0 above).
