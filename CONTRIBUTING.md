# Contributing to ProfileCraft

Thank you for your interest in contributing to **ProfileCraft**! Whether this is your first open-source pull request or you've been shipping tools for years, you are welcome here.

---

## Ways to Contribute

- **Report a bug** using the [Bug Report template](./.github/ISSUE_TEMPLATE/bug_report.yml)
- **Propose a feature or improvement** using the [Feature Request template](./.github/ISSUE_TEMPLATE/feature_request.yml)
- **Submit a new theme preset** to `src/data/themes.ts`
- **Improve accessibility, responsiveness, or documentation**
- **Fix Markdown export edge cases** in `src/lib/markdown.ts`

---

## Getting Started Locally

1. **Fork** this repository on GitHub and **clone** your fork:

   ```bash
   git clone https://github.com/<your-username>/profilecraft.git
   cd profilecraft
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Create a new branch** for your change:

   ```bash
   git checkout -b feat/short-description
   ```

4. **Start the dev server:**

   ```bash
   npm run dev
   ```

---

## Adding a New Theme Preset

Themes in ProfileCraft must only use styling that **genuinely works in GitHub README rendering** (GFM headings/rules/tables/fenced blocks, supported HTML alignment like `<p align="center">`, `shields.io` styles, and SVG card/banner URL color params).

1. Open the app locally and click **Create Theme** in the Theme Gallery to test your colors and preview the real generated `README.md` (or copy a starter JSON template via the **Submit a theme** modal).
2. Add your preset object to the `THEMES` array in `src/data/themes.ts`.
3. Confirm readable text contrast in both dark and light backgrounds (`textPrimary`, `textSecondary`, `textMuted`).
4. Verify the emitted `shields.io` `?style=` parameter matches your theme's `recommendedBadgeStyle` and `githubCompatibilityNote`.
5. Keep any new banner artwork inside `src/components/preview/ThemeBanner.tsx` as clean inline SVG (avoid external image dependencies that may break offline).

---

## Pull Request Checklist

Before opening a pull request, please run:

```bash
npm run typecheck
npm run build
```

Then confirm:

- [ ] Your branch is focused on one clear change (no unrelated formatting sweeps)
- [ ] `npm run typecheck` and `npm run build` pass with zero errors
- [ ] No API keys, tokens, `.env` files, or build artifacts (`dist/`) are committed
- [ ] Real user GitHub fetches never fall back to fake/sample profile data
- [ ] Existing functionality works on desktop, tablet, and mobile viewports
- [ ] If your change alters the UI, include a quick before/after screenshot in the PR description

---

## Reporting Issues

- Include steps to reproduce, expected vs. actual behavior, and your browser/OS version.
- If the bug relates to Markdown rendering, paste the generated `README.md` snippet (removing any personal information you don't want public).

---

## Code Style

- React functional components with strict TypeScript (`strict: true`)
- Reuse existing design tokens from `tailwind.config.ts` (`canvas`, `surface`, `line`, `ink`, `accent`)
- Keep exported Markdown safe and free of arbitrary CSS or `dangerouslySetInnerHTML`

Thank you for helping make ProfileCraft better!
