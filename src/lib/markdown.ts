import { TECH_MAP } from '../data/techStack';
import { getThemeById } from '../data/themes';
import type { BadgeStyle, BuiltInSectionId, ReadmeState, ThemePreset } from '../types/profile';

function escapeShieldText(value: string): string {
  return encodeURIComponent(value.trim().replace(/-/g, '--').replace(/_/g, '__'));
}

function escapeHtmlAttr(value: string): string {
  return value.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function escapeTableCell(value: string): string {
  return value.replace(/\r?\n/g, ' ').replace(/\|/g, '\\|').trim();
}

function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^(https?:|mailto:|#)/i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getShieldStyleParam(style: BadgeStyle, themeDefault: ThemePreset['markdown']['shieldsStyle']): string {
  if (style === 'outline') return 'for-the-badge';
  if (style === 'flat') return 'flat';
  return themeDefault;
}

function hexWithoutHash(hex: string): string {
  return hex.replace('#', '');
}

const SOCIAL_LABEL_MAP: Record<string, string> = {
  github: 'GitHub',
  x: 'X',
  linkedin: 'LinkedIn',
  website: 'Website',
  email: 'Email',
  youtube: 'YouTube',
  bluesky: 'Bluesky',
  mastodon: 'Mastodon',
  devto: 'Dev.to',
};

/**
 * Generates clean, genuinely GitHub-compatible Markdown.
 * Themes alter real GFM structure, supported HTML alignment (`align="center"`),
 * fenced terminal blocks, horizontal dividers, shields.io params, and
 * external SVG stat/banner URL palettes—never fake inline CSS.
 */
export function generateReadmeMarkdown(
  state: ReadmeState,
  customThemes: ThemePreset[] = []
): string {
  const { profile, themeId, badgeStyle, accentOverride, sections } = state;
  const theme = getThemeById(themeId, customThemes);
  const md = theme.markdown;
  const accent = accentOverride ?? theme.tokens.accent;
  const secondary = theme.tokens.accentSecondary;
  const username = profile.username.trim() || 'your-username';
  const shieldStyle = getShieldStyleParam(badgeStyle, md.shieldsStyle);
  const badgeBg = hexWithoutHash(theme.tokens.badgeBg);
  const accentHex = hexWithoutHash(accent);
  const secondaryHex = hexWithoutHash(secondary);
  const surfaceHex = hexWithoutHash(theme.tokens.surface);
  const textHex = hexWithoutHash(theme.tokens.textSecondary);
  const borderHex = hexWithoutHash(theme.tokens.border);
  const isCentered = md.alignment === 'center';
  const alignAttr = isCentered ? 'center' : 'left';

  const builtInBlocks: Record<BuiltInSectionId, () => string> = {
    header: () => {
      const displayName = profile.name || username;
      const meta = [profile.role, profile.location].filter(Boolean).join(' · ');

      if (md.headerStyle === 'terminal') {
        const lines = [
          '```bash',
          `$ whoami`,
          `${displayName} (@${username})`,
        ];
        if (meta) lines.push('', `$ cat role.txt`, meta);
        lines.push('```');
        return lines.join('\n');
      }

      if (md.includeBannerSvg) {
        const bannerText = encodeURIComponent(displayName);
        const bannerDesc = encodeURIComponent(profile.role || username);
        const bannerUrl = `https://capsule-render.vercel.app/api?type=${md.capsuleType}&height=180&color=0:${accentHex},100:${secondaryHex}&text=${bannerText}&desc=${bannerDesc}&fontColor=${theme.tokens.isLight ? '14171F' : 'F3F4F8'}&fontSize=42&descSize=16&descAlignY=66`;
        const lines = [
          `<p align="${alignAttr}">`,
          `  <img src="${bannerUrl}" alt="${escapeHtmlAttr(displayName)} header banner" />`,
          `</p>`,
        ];
        return lines.join('\n');
      }

      if (md.headerStyle === 'editorial') {
        const lines = [`# ${displayName}`];
        if (meta) lines.push('', `*${meta}*`);
        lines.push('', '---');
        return lines.join('\n');
      }

      const lines = isCentered
        ? [
            `<div align="center">`,
            `  <h1>${displayName}</h1>`,
            meta ? `  <p>${meta}</p>` : '',
            `</div>`,
          ].filter(Boolean)
        : [`# ${displayName}`, ...(meta ? ['', `> ${meta}`] : [])];
      return lines.join('\n');
    },

    intro: () => {
      const lines: string[] = [];
      if (profile.bio.trim()) {
        lines.push(
          isCentered
            ? `<p align="center">${profile.bio.trim()}</p>`
            : profile.bio.trim()
        );
      }
      const focus: string[] = [];
      if (profile.currentlyWorkingOn.trim()) {
        focus.push(`- **Currently building:** ${profile.currentlyWorkingOn.trim()}`);
      }
      if (profile.currentlyLearning.trim()) {
        focus.push(`- **Currently exploring:** ${profile.currentlyLearning.trim()}`);
      }
      if (profile.website.trim()) {
        const cleanUrl = profile.website.startsWith('http')
          ? profile.website
          : `https://${profile.website}`;
        focus.push(`- **Website:** [${profile.website.replace(/^https?:\/\//, '')}](${cleanUrl})`);
      }
      if (focus.length > 0) {
        if (lines.length > 0) lines.push('');
        lines.push(...focus);
      }
      return lines.join('\n');
    },

    about: () => {
      if (!profile.about.trim()) return '';
      const heading = md.headerStyle === 'terminal' ? '### `$ cat about.md`' : '### About';
      return [heading, '', profile.about.trim()].join('\n');
    },

    badges: () => {
      const items = profile.badges.filter((b) => b.trim().length > 0);
      if (items.length === 0) return '';
      const imgs = items.map((label) => {
        const encoded = escapeShieldText(label);
        return `  <img src="https://img.shields.io/badge/-${encoded}-${badgeBg}?style=${shieldStyle}&labelColor=${accentHex}" alt="${escapeHtmlAttr(label)}" />`;
      });
      return [`<p align="${alignAttr}">`, ...imgs, `</p>`].join('\n');
    },

    socials: () => {
      const links = profile.socialLinks.filter((l) => l.url.trim().length > 0);
      if (links.length === 0) return '';
      const formatted = links.map((link) => {
        const label = link.label.trim() || SOCIAL_LABEL_MAP[link.platform] || link.platform;
        return `[${label}](${normalizeUrl(link.url)})`;
      });
      const heading = md.headerStyle === 'terminal' ? '### `$ ls links/`' : '### Links';
      const body = isCentered
        ? `<p align="center">${formatted.join(' · ')}</p>`
        : formatted.join(' · ');
      return [heading, '', body].join('\n');
    },

    stack: () => {
      const items = profile.techStack
        .map((id) => TECH_MAP.get(id))
        .filter((item): item is NonNullable<typeof item> => Boolean(item));
      if (items.length === 0) return '';

      const badges = items.map((tech) => {
        const logoHex =
          theme.id === 'monochrome'
            ? hexWithoutHash(theme.tokens.textPrimary)
            : theme.tokens.isLight && tech.id === 'nextjs'
              ? '14171F'
              : hexWithoutHash(tech.color);
        return `  <img src="https://img.shields.io/badge/${escapeShieldText(tech.label)}-${badgeBg}?style=${shieldStyle}&logo=${tech.badgeSlug}&logoColor=${logoHex}" alt="${escapeHtmlAttr(tech.label)}" />`;
      });
      const heading = md.headerStyle === 'terminal' ? '### `$ stack --list`' : '### Stack';
      return [heading, '', `<p align="${alignAttr}">`, ...badges, '</p>'].join('\n');
    },

    projects: () => {
      if (profile.projects.length === 0) return '';
      const heading = md.headerStyle === 'terminal' ? '### `$ ls -la projects/`' : '### Selected Work';
      const rows = profile.projects.map(
        (project) =>
          `| [${escapeTableCell(project.name)}](${normalizeUrl(project.url)}) | ${escapeTableCell(project.description)} | \`${escapeTableCell(project.language)}\` |`
      );
      return [
        heading,
        '',
        '| Repository | Summary | Language |',
        '| :--- | :--- | :--- |',
        ...rows,
      ].join('\n');
    },

    stats: () => {
      const hideBorder = md.statsHideBorder ? 'true' : 'false';
      const imgs: string[] = [
        `  <img height="156" src="https://github-readme-stats.vercel.app/api?username=${username}&show_icons=true&hide_border=${hideBorder}&bg_color=${surfaceHex}&title_color=${accentHex}&icon_color=${accentHex}&text_color=${textHex}&border_color=${borderHex}" alt="${username} GitHub stats" />`,
      ];
      if (profile.statsConfig.showLanguages) {
        imgs.push(
          `  <img height="156" src="https://github-readme-stats.vercel.app/api/top-langs/?username=${username}&layout=compact&hide_border=${hideBorder}&bg_color=${surfaceHex}&title_color=${accentHex}&text_color=${textHex}&border_color=${borderHex}" alt="${username} top languages" />`
        );
      }
      const heading = md.headerStyle === 'terminal' ? '### `$ gh stats`' : '### GitHub Statistics';
      return [heading, '', `<p align="${alignAttr}">`, ...imgs, '</p>'].join('\n');
    },

    activity: () => {
      const heading = md.headerStyle === 'terminal' ? '### `$ git log --graph`' : '### Activity';
      return [
        heading,
        '',
        `<p align="${alignAttr}">`,
        `  <img src="https://github-readme-activity-graph.vercel.app/graph?username=${username}&bg_color=${surfaceHex}&color=${textHex}&line=${accentHex}&point=${secondaryHex}&area=true&hide_border=${md.statsHideBorder ? 'true' : 'false'}" alt="${username} contribution graph" />`,
        `</p>`,
      ].join('\n');
    },
  };

  const parts = sections
    .filter((section) => section.enabled)
    .map((section) => {
      if (section.id.startsWith('custom:')) {
        const customId = section.id.slice('custom:'.length);
        const found = profile.customSections.find((item) => item.id === customId);
        if (!found || (!found.title.trim() && !found.content.trim())) return '';
        const heading = found.title.trim()
          ? md.headerStyle === 'terminal'
            ? `### \`$ cat ${found.title.trim().toLowerCase().replace(/\s+/g, '_')}.md\``
            : `### ${found.title.trim()}`
          : '';
        return [heading, found.content.trim()].filter(Boolean).join('\n\n');
      }
      return builtInBlocks[section.id as BuiltInSectionId]?.() ?? '';
    })
    .filter((block) => block.trim().length > 0);

  const separator = md.headerStyle === 'editorial' ? '\n\n---\n\n' : '\n\n';
  return `${parts.join(separator)}\n`;
}

export function generateThemeJsonSchema(
  themeId: string,
  customThemes: ThemePreset[] = []
): string {
  const theme = getThemeById(themeId, customThemes);
  return JSON.stringify(
    {
      id: theme.id,
      name: theme.name,
      category: theme.category,
      shortDesc: theme.shortDesc,
      summary: theme.summary,
      recommendedBadgeStyle: theme.recommendedBadgeStyle,
      tokens: {
        bg: theme.tokens.bg,
        surface: theme.tokens.surface,
        border: theme.tokens.border,
        textPrimary: theme.tokens.textPrimary,
        textSecondary: theme.tokens.textSecondary,
        accent: theme.tokens.accent,
        accentSecondary: theme.tokens.accentSecondary,
        heatmap: theme.tokens.heatmap,
        isLight: theme.tokens.isLight,
        fontMode: theme.tokens.fontMode,
      },
      markdown: {
        headerStyle: theme.markdown.headerStyle,
        alignment: theme.markdown.alignment,
        includeBannerSvg: theme.markdown.includeBannerSvg,
        capsuleType: theme.markdown.capsuleType,
        shieldsStyle: theme.markdown.shieldsStyle,
        statsHideBorder: theme.markdown.statsHideBorder,
      },
    },
    null,
    2
  );
}
