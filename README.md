<div align="center">

# ProfileCraft

**Your GitHub profile. Your identity.**

An open-source developer identity platform combining a visual **GitHub Profile README Generator (Studio Mode)** with an interactive **3D Automotive Portfolio Showroom (Reality Mode)** and Supabase-backed public publishing (`/p/:slug`).

[![License: MIT](https://img.shields.io/badge/License-MIT-9B8AFF.svg)](./LICENSE)
[![React 18](https://img.shields.io/badge/React-18.3-719AFF.svg)](https://react.dev)
[![TypeScript 5.7](https://img.shields.io/badge/TypeScript-5.7-3178C6.svg)](https://www.typescriptlang.org)
[![Three.js 0.170](https://img.shields.io/badge/Three.js-0.170-FFFFFF.svg?labelColor=0B0C10)](https://threejs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20RLS-3ECF8E.svg)](https://supabase.com)

[Live Website](https://getprofilecraft.vercel.app) · [GitHub Repository](https://github.com/cipher6859-alt/ProfileCraft) · [Report a Bug](./.github/ISSUE_TEMPLATE/bug_report.yml) · [Request a Feature](./.github/ISSUE_TEMPLATE/feature_request.yml)

</div>

---

## Table of Contents

- [Overview](#overview)
- [Studio Mode](#studio-mode)
- [Reality Mode (3D Automotive Experience)](#reality-mode-3d-automotive-experience)
- [Public Publishing (GitHub OAuth & Supabase)](#public-publishing-github-oauth--supabase)
- [Security Notes](#security-notes)
- [Tech Stack](#tech-stack)
- [Installation & Local Setup](#installation--local-setup)
- [Environment Variables](#environment-variables)
- [Database Migration (Optional for Publishing)](#database-migration-optional-for-publishing)
- [Project Structure](#project-structure)
- [Known Limitations & Status](#known-limitations--status)
- [Contributing](#contributing)
- [Roadmap](#roadmap)
- [3D Model Attribution (CC BY-SA 4.0)](#3d-model-attribution-cc-by-sa-40)
- [License](#license)

---

## Overview

ProfileCraft gives developers two connected ways to present their work from a single local draft (`ReadmeState`):

1. **Studio Mode** — Design and export a clean, GitHub-compatible `<username>/<username>/README.md` visually without hand-coding HTML alignment tags or SVG card parameters.
2. **Reality Mode** — Switch seamlessly into a lazy-loaded 3D automotive showroom featuring a real Porsche 911 Carrera 4S model, customizable finishes, and an editorial developer portfolio powered by the same profile data.

Ordinary editing in both Studio Mode and Reality Mode works entirely offline in your browser's `localStorage` with **no login required**. GitHub OAuth is only used when you explicitly publish a public portfolio URL at `/p/<your-github-username>`.

---

## Studio Mode

A refined, three-panel visual workspace built for speed and GitHub Markdown accuracy:

- **Left Sidebar (`240px`):** `Dashboard`, `My Profiles`, `Profile Builder`, `Theme Gallery`, `Components Library`, `Community Themes`, `Settings`, and quick repository links.
- **Center Editor:** Editable identity fields (name, username, role, bio, location, company, website), Markdown-enabled About section, status badges, social links, searchable tech stack selector (16 languages & tools with inline SVG icons), pinned projects, statistics & contribution graph options, and custom Markdown sections.
- **Right Live Preview:** Instant rendered preview via a safe custom Markdown parser (no `dangerouslySetInnerHTML`), `Raw` Markdown tab, `Desktop` / `Mobile (375px)` preview modes, and one-click `Copy MD`.
- **Drag-and-Drop & History:** Reorder built-in and custom sections with drag-and-drop or arrow controls, toggle visibility, and step through a 50-level Undo/Redo stack (`Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`).
- **8 Built-In Themes + Custom Theme Creator:**
  - `Midnight`, `Aurora`, `Minimal`, `Terminal`, `Neon`, `Editorial`, `Monochrome`, and `Cyberpunk`
  - Category filtering, search, favorites, accent overrides, badge styles, density toggles, and a custom theme modal.
  - Every theme outputs **GitHub-supported Markdown and SVG parameters only**—no unsupported CSS is injected into exported READMEs.
- **Optional GitHub Profile Import:** Fetch real public metadata (`name`, `avatar`, `bio`, `location`, `company`, `blog`, `public_repos`, `followers`, top non-fork repositories, and detected languages) from the unauthenticated GitHub REST API with clear loading, empty, `404`, and rate-limit error states.
- **Multi-Profile Local Storage:** Create, duplicate, rename, switch, delete, and export drafts as JSON locally. Download `README.md` or copy raw Markdown anytime.

---

## Reality Mode (3D Automotive Experience)

Toggled directly from the editor toolbar via **Studio | Reality**, Reality Mode is **lazy-loaded** so Three.js, React Three Fiber, Drei, and the 3D model never impact the landing page or initial Studio Mode bundle.

- **Real Vehicle Model:** Displays an unmodified local copy of the CC BY-SA 4.0 **Porsche 911 Carrera 4S** GLB asset (`public/models/porsche-911-carrera-4s.glb`).
- **Factory-Inspired Configurator (Editor Mode):**
  - **8 Exterior PBR Paints:** `GT Silver` (default), `Chalk`, `Guards Red`, `Gentian Blue`, `Jet Black`, `Graphite Grey`, `Racing Yellow`, and `Oak Green` with distinct metallic/clearcoat/satin characteristics.
  - **Paint Finish:** `Gloss`, `Satin`, or `Matte`.
  - **Wheels & Details:** 4 alloy finishes (`Platinum Silver`, `Satin Gunmetal`, `Gloss Black`, `Titanium Grey`), 3 brake caliper colors (`Black`, `Red`, `Yellow`), and 2 tyre finishes (`Matte Rubber`, `Satin Dressed`).
- **360° Architectural Showroom:** Softbox studio ceiling lights, subtle satin epoxy floor reflections, circular exhibition pavilion, `Midnight` / `Studio` / `Violet` lighting moods, smooth OrbitControls with optional auto-orbit, and camera presets (`Hero`, `Front`, `Side`, `Rear`, `360°`).
- **Editorial Developer Portfolio Overlay:** 4 subtle 3D showroom hotspots linked to a responsive glassmorphic panel (right-hand panel on desktop/tablet, expandable drawer on mobile) with 5 real-data sections:
  - `Overview`, `About`, `Skills`, `GitHub`, and `Projects` (with detailed repository inspection and external links).
- **Graceful Fallbacks:** Includes a WebGL error boundary, context-loss recovery, non-WebGL readable fallback view, and `prefers-reduced-motion` support.

> **Asset scope note:** The integrated GLB is exterior-only (no modeled interior cabin/dashboard) and uses merged axle meshes without a separate spoiler mesh, so unsupported interior/spoiler options are not faked.

---

## Public Publishing (GitHub OAuth & Supabase)

ProfileCraft supports shareable, read-only public portfolios routed at `/p/:slug` (configured via `vercel.json` SPA rewrites and immutable caching for `/models/*` and `/assets/*`).

- **Read-Only Public Viewer (`/p/:slug`):** Lazy-loads `PublicPortfolioPage`, validates fetched payloads at runtime with `validateSharedPortfolio()`, hides editing/configuration controls, preserves all 5 portfolio sections and camera controls, and handles `loading`, `found`, `not_found`, `unpublished`, `unconfigured`, and `error` (with retry) states.
- **GitHub OAuth Only When Publishing:** Editing stays login-free. Clicking **Publish** in the editor toolbar opens the publish dialog where users can sign in with GitHub via Supabase Auth (`PKCE` flow), inspect their verified GitHub identity and snapshot size (`64 KB` cap), and manage their live snapshot:
  - Create / Publish portfolio
  - Update published snapshot
  - Unpublish (sets `is_published = false` without touching local drafts)
  - Delete published row (with inline confirmation; local drafts stay intact)
- **Canonical Data Contract:** Local edits in `localStorage` **never** auto-publish. Publishing writes a validated `SharedPortfolio` snapshot tied to the authenticated owner in `public.published_portfolios`.

---

## Security Notes

- **No Secret Keys in Frontend Code:** Only `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (public publishable/`anon` key) are read from the environment. `src/lib/supabase.ts` explicitly refuses to initialize if given an `sb_secret_*` key or a JWT with `role: "service_role"`.
- **Server-Side GitHub Identity Verification:** Client-side checks and `user.user_metadata` are **not** trusted as authoritative because authenticated users can edit `user_metadata` via `updateUser()`. The hardened RLS migration (`supabase/migrations/20261225_github_identity_rls.sql`) defines a `SECURITY DEFINER` helper (`public.current_github_login()`, locked `search_path = ''`) reading **`auth.identities.identity_data`** (`user_name` first, then `preferred_username`) and enforces exact case-insensitive matches against `slug`, `github_login`, and `payload->'identity'->>'username'` on both `INSERT` and `UPDATE`.
- **Strict Payload Validation & Safe Rendering:**
  - Enforces a `64 KB` maximum snapshot size both client-side (`portfolioSchema.ts`) and in Postgres (`CHECK` constraint).
  - Reserves system paths (`admin`, `api`, `auth`, `studio`, `reality`, `settings`, etc.) against public slugs.
  - Allows only `https:`, `http:`, and `mailto:` for external links and `https:`/`http:` for image URLs (`javascript:` and `data:` are stripped).
  - Uses a custom safe Markdown renderer—never `dangerouslySetInnerHTML`.
- **Row Level Security (RLS):** Public visitors can only `SELECT` rows where `is_published = true`. Authenticated owners can read their own unpublished/published rows and delete only rows matching `auth.uid() = owner_id`.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| Framework | React 18.3 + TypeScript 5.7 |
| Build Tool | Vite 6.0 |
| Styling | Tailwind CSS 3.4 + custom CSS tokens (`#0B0C10`, `#111319`, `#9B8AFF`, `#719AFF`) |
| 3D Engine | Three.js `0.170.0` + React Three Fiber `8.18.0` + Drei `9.122.0` |
| Backend & Auth | Supabase (`@supabase/supabase-js` 2.x, GitHub OAuth PKCE, Postgres RLS) |
| Typography | Inter & JetBrains Mono bundled locally via `@fontsource` |
| Icons | Lucide React + custom inline SVG tech icons |
| Local Persistence | Browser `localStorage` |
| Hosting Config | Vercel (`vercel.json` rewrites & immutable asset caching) |

---

## Installation & Local Setup

### Prerequisites

- [Node.js](https://nodejs.org/) 18+
- `npm` 9+

### Steps

1. Clone the repository:

   ```bash
   git clone https://github.com/cipher6859-alt/ProfileCraft.git
   cd ProfileCraft
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. *(Optional, for publishing)* Copy `.env.example` to `.env.local` and fill in your Supabase project values (see [Environment Variables](#environment-variables)).

4. Start the development server:

   ```bash
   npm run dev
   ```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite dev server (default `http://localhost:5173`) |
| `npm run typecheck` | Run TypeScript type checking (`tsc --noEmit`) |
| `npm run build` | Type-check and build the production bundle into `dist/` |
| `npm run preview` | Preview the production `dist/` build locally |

---

## Environment Variables

To enable GitHub OAuth and public portfolio publishing, copy [`.env.example`](./.env.example) to `.env.local` (which is excluded by `.gitignore`):

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
```

- Find these values in **Supabase Dashboard → Project Settings → API**.
- **Never** place a Supabase `secret` or `service_role` key in any `VITE_*` variable.
- If these variables are omitted, ProfileCraft still runs cleanly: Studio Mode and Reality Mode stay fully functional locally, and `/p/:slug` shows an honest unconfigured state.
- When deploying to Vercel, add the same two variables in **Project Settings → Environment Variables**.

---

## Database Migration (Optional for Publishing)

Reference schema and additive RLS hardening live under `supabase/`:

- [`supabase/schema.sql`](./supabase/schema.sql) — Documents the verified `public.published_portfolios` table (`owner_id`, `github_login`, `slug`, `payload`, `is_published`, `updated_at`).
- [`supabase/migrations/20261225_github_identity_rls.sql`](./supabase/migrations/20261225_github_identity_rls.sql) — Safe, idempotent migration (does not drop tables or recreate triggers) that replaces legacy policies with GitHub-identity-verified RLS policies.

Before publishing live:
1. Run `supabase/migrations/20261225_github_identity_rls.sql` in the **Supabase SQL Editor**.
2. Enable the **GitHub** provider under **Supabase Dashboard → Authentication → Providers**.
3. Add your Redirect URLs under **Authentication → URL Configuration** (`http://localhost:5173`, `http://127.0.0.1:4173`, and your production URL).

---

## Project Structure

```text
├── .github/ISSUE_TEMPLATE/          # Bug report & feature request forms
├── public/models/
│   ├── ATTRIBUTION.md               # CC BY-SA 4.0 model license & credit details
│   └── porsche-911-carrera-4s.glb   # Local unmodified 3D vehicle asset
├── supabase/
│   ├── migrations/
│   │   └── 20261225_github_identity_rls.sql
│   └── schema.sql                   # Reference table & RLS documentation
├── src/
│   ├── components/
│   │   ├── builder/                 # 3-panel Studio Mode workspace & toolbar
│   │   ├── gallery/                 # Theme Gallery grid
│   │   ├── layout/                  # Landing Navbar & Footer
│   │   ├── modals/                  # Create Theme, Preview, Repo, Submit & Publish modals
│   │   ├── preview/                 # README preview renderer, grid & SVG banners
│   │   ├── public/                  # Lazy-loaded /p/:slug PublicPortfolioPage
│   │   ├── reality/                 # Lazy-loaded 3D showroom, Porsche model, hotspots & panels
│   │   ├── sections/                # Landing page sections
│   │   └── ui/                      # Shared UI primitives
│   ├── config/site.ts               # Repository metadata & links
│   ├── data/                        # Built-in themes, tech stack catalog & sample profiles
│   ├── hooks/                       # Workspace state, theme library & Supabase auth hooks
│   ├── lib/                         # GitHub API, Markdown generator, validator, Supabase & publishing
│   └── types/                       # TypeScript definitions
├── .env.example
├── vercel.json                      # SPA /p/:slug rewrites & cache headers
├── CONTRIBUTING.md
├── LICENSE
└── package.json
```

---

## Known Limitations & Status

- **Live publishing verification pending setup:** The Supabase client, GitHub OAuth flow, verified identity helper, publishing modal, and hardened RLS migration are implemented and type-checked/built. End-to-end live publishing (`found` 3D public URL, owner-only `INSERT`/`UPDATE`/`DELETE` checks after running the migration, and interactive GitHub OAuth redirect) still needs to be exercised once the SQL migration is applied and Redirect URLs are configured in your Supabase project.
- **Unauthenticated GitHub import limits:** Capped at 60 requests/hour per IP (each import uses 2 requests). GitHub's public REST API does not expose annual contribution calendars or streaks, so fetched real accounts display an honest scope notice instead of fabricated heatmaps.
- **External SVG services in exported READMEs:** Generated Markdown references free community renderers (`img.shields.io`, `capsule-render.vercel.app`, `github-readme-stats.vercel.app`, `github-readme-activity-graph.vercel.app`); uptime depends on those services.
- **No direct GitHub README commit/PR API:** Copy or download `README.md` and commit it to your `<username>/<username>` repository manually.
- **3D bundle size:** The lazy-loaded `porsche-911-carrera-4s.glb` asset is ~24.2 MB uncompressed and only downloads when entering Reality Mode or viewing a published 3D portfolio.
- **Repository links constant:** `src/config/site.ts` still contains template `profilecraft/profilecraft` URLs if you wish to update the in-app repository links later.

---

## Contributing

Contributions are welcome—bug fixes, accessibility improvements, documentation updates, and new GitHub-compatible theme presets.

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines, and use the issue templates for [bug reports](./.github/ISSUE_TEMPLATE/bug_report.yml) and [feature requests](./.github/ISSUE_TEMPLATE/feature_request.yml).

---

## Roadmap

Planned ideas not yet implemented:

- [ ] Complete end-to-end live verification of Supabase GitHub OAuth publishing and RLS enforcement
- [ ] JSON backup **import** inside Settings (JSON export is already implemented)
- [ ] Optional GitHub-native `<picture>` dark/light theme export toggle
- [ ] Self-hostable or configurable stats/banner endpoint URLs
- [ ] Optional authenticated GitHub GraphQL integration for real contribution calendars
- [ ] Direct `README.md` commit/PR helper
- [ ] Additional community-contributed themes and optimized/compressed 3D model variants

---

## 3D Model Attribution (CC BY-SA 4.0)

Reality Mode displays a local, unmodified copy of the following Creative Commons model (`public/models/porsche-911-carrera-4s.glb`):

- **Title:** `(FREE) Porsche 911 Carrera 4S`
- **Author:** [Karol Miklas](https://sketchfab.com/karolmiklas)
- **Source:** [Sketchfab](https://sketchfab.com/3d-models/free-porsche-911-carrera-4s-d01b254483794de3819786d93e0e1ebf)
- **License:** [Creative Commons Attribution-ShareAlike 4.0 International (CC BY-SA 4.0)](http://creativecommons.org/licenses/by-sa/4.0/)

All embedded glTF author and license metadata are preserved unmodified. Under **CC BY-SA 4.0**, any redistributed adaptations of this 3D model asset must credit the author, link to the license, indicate changes, and be distributed under the same license. See [`public/models/ATTRIBUTION.md`](./public/models/ATTRIBUTION.md) for full details.

ProfileCraft is an independent open-source project and does not claim ownership of the Porsche name, Porsche 911 Carrera 4S design, crest, or related trademarks. All trademarks belong to Dr. Ing. h.c. F. Porsche AG.

---

## License

ProfileCraft source code is released under the [MIT License](./LICENSE). Third-party 3D assets under `public/models/` remain governed by their respective licenses (`CC BY-SA 4.0` above).
