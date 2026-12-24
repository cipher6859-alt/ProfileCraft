import { useMemo, useState } from 'react';
import { Code2, Eye, Plus } from 'lucide-react';
import { SAMPLE_PROFILE } from '../../data/sampleProfiles';
import { generateReadmeMarkdown } from '../../lib/markdown';
import { cn } from '../../lib/utils';
import type {
  BannerArtwork,
  ProfileData,
  ThemeCategory,
  ThemeHeaderStyle,
  ThemePreset,
} from '../../types/profile';
import { ReadmePreview } from '../preview/ReadmePreview';
import { Button } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';
import { Modal } from '../ui/Modal';

interface CreateThemeModalProps {
  open: boolean;
  previewProfile?: ProfileData;
  onClose: () => void;
  onSaveTheme: (theme: ThemePreset, applyImmediately: boolean) => void;
}

const ARTWORK_OPTIONS: Array<{ id: BannerArtwork; label: string }> = [
  { id: 'aurora', label: 'Aurora' },
  { id: 'midnight', label: 'Midnight' },
  { id: 'neon', label: 'Neon Grid' },
  { id: 'cyberpunk', label: 'Cyberpunk' },
  { id: 'terminal', label: 'Terminal' },
  { id: 'editorial', label: 'Editorial' },
  { id: 'monochrome', label: 'Monochrome' },
  { id: 'minimal', label: 'Minimal' },
];

export function CreateThemeModal({
  open,
  previewProfile,
  onClose,
  onSaveTheme,
}: CreateThemeModalProps) {
  const [name, setName] = useState('Obsidian Wave');
  const [shortDesc, setShortDesc] = useState('Custom dark slate & violet');
  const [category, setCategory] = useState<ThemeCategory>('Dark');
  const [bg, setBg] = useState('#0D0E14');
  const [surface, setSurface] = useState('#141620');
  const [border, setBorder] = useState('#272B3B');
  const [accent, setAccent] = useState('#9B8AFF');
  const [secondary, setSecondary] = useState('#719AFF');
  const [isLight, setIsLight] = useState(false);
  const [fontMode, setFontMode] = useState<'sans' | 'mono'>('sans');
  const [artwork, setArtwork] = useState<BannerArtwork>('aurora');
  const [alignment, setAlignment] = useState<'left' | 'center'>('left');
  const [headerStyle, setHeaderStyle] = useState<ThemeHeaderStyle>('banner');
  const [shieldsStyle, setShieldsStyle] = useState<'flat-square' | 'flat' | 'for-the-badge'>('flat-square');
  const [hideBorder, setHideBorder] = useState(false);
  const [previewTab, setPreviewTab] = useState<'preview' | 'markdown'>('preview');

  const draftTheme = useMemo<ThemePreset>(() => {
    const slug =
      name
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'custom-theme';

    return {
      id: `custom-${slug}-${Date.now()}`,
      name: name.trim() || 'Untitled Theme',
      category,
      authorLabel: 'Custom theme',
      shortDesc: shortDesc.trim() || 'User-created preset',
      summary: `Custom ${isLight ? 'light' : 'dark'} GitHub-compatible preset created in ProfileCraft.`,
      tags: ['custom', category.toLowerCase(), isLight ? 'light' : 'dark'],
      recommendedBadgeStyle:
        shieldsStyle === 'for-the-badge' ? 'outline' : shieldsStyle === 'flat' ? 'flat' : 'minimal',
      isCustom: true,
      tokens: {
        bg,
        surface,
        surfaceAlt: isLight ? '#ECEEF3' : '#1B1E2B',
        border,
        textPrimary: isLight ? '#14171F' : '#F3F4F8',
        textSecondary: isLight ? '#4F5665' : '#A4A9BC',
        textMuted: isLight ? '#7B8291' : '#6E7488',
        accent,
        accentSecondary: secondary,
        accentSoft: `${accent}22`,
        badgeBg: surface,
        badgeBorder: border,
        badgeText: isLight ? '#2A2F3A' : '#DDE0EB',
        heatmap: isLight
          ? ['#EAECEF', `${accent}44`, `${accent}88`, `${accent}BB`, accent]
          : ['#1B1E27', `${accent}44`, `${accent}77`, `${accent}BB`, accent],
        isLight,
        fontMode,
      },
      markdown: {
        headerStyle,
        alignment,
        includeBannerSvg: headerStyle === 'banner',
        capsuleType: artwork === 'neon' ? 'slice' : artwork === 'cyberpunk' || artwork === 'aurora' ? 'waving' : 'soft',
        bannerArtwork: artwork,
        shieldsStyle,
        statsHideBorder: hideBorder,
        githubCompatibilityNote:
          'Uses real GFM structure, supported HTML alignment, shields.io style params, and matching SVG stat/banner URL hex colors.',
      },
    };
  }, [
    name,
    shortDesc,
    category,
    bg,
    surface,
    border,
    accent,
    secondary,
    isLight,
    fontMode,
    artwork,
    alignment,
    headerStyle,
    shieldsStyle,
    hideBorder,
  ]);

  const sample = previewProfile ?? SAMPLE_PROFILE;

  const previewMarkdown = useMemo(
    () =>
      generateReadmeMarkdown(
        {
          profile: sample,
          themeId: draftTheme.id,
          badgeStyle: draftTheme.recommendedBadgeStyle,
          density: 'compact',
          accentOverride: null,
          sections: [
            { id: 'header', label: 'Header', description: '', enabled: true },
            { id: 'intro', label: 'Intro', description: '', enabled: true },
            { id: 'badges', label: 'Badges', description: '', enabled: true },
            { id: 'stats', label: 'Stats', description: '', enabled: true },
          ],
        },
        [draftTheme]
      ),
    [draftTheme, sample]
  );

  const handleSave = (applyImmediately: boolean) => {
    onSaveTheme(draftTheme, applyImmediately);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create custom theme"
      description="Tune real GitHub-compatible colors, SVG banner style, badge format, and alignment."
      maxWidthClass="max-w-4xl"
      footer={
        <>
          <Button variant="ghost" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleSave(false)}>
            <Plus className="h-3.5 w-3.5" />
            Save to gallery
          </Button>
          <Button variant="primary" size="sm" onClick={() => handleSave(true)}>
            Save &amp; Apply
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Controls */}
        <div className="lg:col-span-5 space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11.5px] text-ink-secondary">Theme name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="h-8 w-full rounded-[7px] border border-line bg-canvas px-2.5 text-[12.5px] text-ink-primary focus:border-accent-violet focus:outline-none"
              />
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] text-ink-secondary">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ThemeCategory)}
                className="h-8 w-full rounded-[7px] border border-line bg-canvas px-2 text-[12.5px] text-ink-primary focus:border-accent-violet focus:outline-none"
              >
                {(['Dark', 'Light', 'Minimal', 'Neon', 'Editorial', 'Retro'] as const).map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-[11.5px] text-ink-secondary">Short descriptor</label>
            <input
              type="text"
              value={shortDesc}
              onChange={(e) => setShortDesc(e.target.value)}
              className="h-8 w-full rounded-[7px] border border-line bg-canvas px-2.5 text-[12.5px] text-ink-primary focus:border-accent-violet focus:outline-none"
            />
          </div>

          {/* Color pickers */}
          <div>
            <div className="mb-1.5 text-[11.5px] text-ink-secondary">Palette</div>
            <div className="grid grid-cols-5 gap-2">
              {[
                { label: 'Bg', value: bg, setter: setBg },
                { label: 'Surface', value: surface, setter: setSurface },
                { label: 'Border', value: border, setter: setBorder },
                { label: 'Accent', value: accent, setter: setAccent },
                { label: 'Second', value: secondary, setter: setSecondary },
              ].map((item) => (
                <label key={item.label} className="block cursor-pointer text-center">
                  <input
                    type="color"
                    value={item.value}
                    onChange={(e) => item.setter(e.target.value)}
                    className="h-8 w-full cursor-pointer rounded-[6px] border border-line bg-transparent p-0.5"
                  />
                  <span className="mt-1 block font-mono text-[10px] text-ink-muted">
                    {item.label}
                  </span>
                </label>
              ))}
            </div>
          </div>

          {/* Banner artwork */}
          <div>
            <label className="mb-1 block text-[11.5px] text-ink-secondary">Banner artwork</label>
            <select
              value={artwork}
              onChange={(e) => setArtwork(e.target.value as BannerArtwork)}
              className="h-8 w-full rounded-[7px] border border-line bg-canvas px-2 text-[12.5px] text-ink-primary focus:border-accent-violet focus:outline-none"
            >
              {ARTWORK_OPTIONS.map((opt) => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* Header & alignment */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11.5px] text-ink-secondary">Markdown header</label>
              <select
                value={headerStyle}
                onChange={(e) => setHeaderStyle(e.target.value as ThemeHeaderStyle)}
                className="h-8 w-full rounded-[7px] border border-line bg-canvas px-2 text-[12.5px] text-ink-primary focus:border-accent-violet focus:outline-none"
              >
                <option value="banner">SVG Banner</option>
                <option value="clean">Clean GFM</option>
                <option value="editorial">Editorial Rules</option>
                <option value="terminal">Terminal Block</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] text-ink-secondary">Alignment</label>
              <div className="grid grid-cols-2 gap-1 rounded-[7px] border border-line bg-canvas p-0.5 h-8">
                {(['left', 'center'] as const).map((al) => (
                  <button
                    key={al}
                    type="button"
                    onClick={() => setAlignment(al)}
                    className={cn(
                      'rounded-[5px] text-[11.5px] font-medium capitalize',
                      alignment === al ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted'
                    )}
                  >
                    {al}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Shields & Mode */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-[11.5px] text-ink-secondary">Shields style</label>
              <select
                value={shieldsStyle}
                onChange={(e) =>
                  setShieldsStyle(e.target.value as 'flat-square' | 'flat' | 'for-the-badge')
                }
                className="h-8 w-full rounded-[7px] border border-line bg-canvas px-2 text-[12px] text-ink-primary focus:border-accent-violet focus:outline-none"
              >
                <option value="flat-square">flat-square</option>
                <option value="flat">flat</option>
                <option value="for-the-badge">for-the-badge</option>
              </select>
            </div>
            <div>
              <label className="mb-1 block text-[11.5px] text-ink-secondary">Surface tone</label>
              <div className="grid grid-cols-2 gap-1 rounded-[7px] border border-line bg-canvas p-0.5 h-8">
                <button
                  type="button"
                  onClick={() => {
                    setIsLight(false);
                    setBg('#0D0E14');
                    setSurface('#141620');
                    setBorder('#272B3B');
                  }}
                  className={cn(
                    'rounded-[5px] text-[11.5px] font-medium',
                    !isLight ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted'
                  )}
                >
                  Dark
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsLight(true);
                    setBg('#F8F9FB');
                    setSurface('#FFFFFF');
                    setBorder('#E1E4EA');
                  }}
                  className={cn(
                    'rounded-[5px] text-[11.5px] font-medium',
                    isLight ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted'
                  )}
                >
                  Light
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1 text-[12px]">
            <label className="inline-flex items-center gap-2 cursor-pointer text-ink-secondary">
              <input
                type="checkbox"
                checked={fontMode === 'mono'}
                onChange={(e) => setFontMode(e.target.checked ? 'mono' : 'sans')}
                className="rounded border-line accent-[#9B8AFF]"
              />
              Monospace preview
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer text-ink-secondary">
              <input
                type="checkbox"
                checked={hideBorder}
                onChange={(e) => setHideBorder(e.target.checked)}
                className="rounded border-line accent-[#9B8AFF]"
              />
              Borderless stats SVG
            </label>
          </div>
        </div>

        {/* Live Preview & Markdown */}
        <div className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <div className="inline-flex rounded-[7px] border border-line bg-canvas p-0.5">
              <button
                type="button"
                onClick={() => setPreviewTab('preview')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium',
                  previewTab === 'preview' ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted'
                )}
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => setPreviewTab('markdown')}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-[5px] px-2.5 py-1 text-[12px] font-medium',
                  previewTab === 'markdown' ? 'bg-surface-elevated text-ink-primary' : 'text-ink-muted'
                )}
              >
                <Code2 className="h-3.5 w-3.5" />
                Generated MD
              </button>
            </div>
            <span className="font-mono text-[10.5px] text-ink-muted">GitHub-native output</span>
          </div>

          {previewTab === 'preview' ? (
            <ReadmePreview
              profile={sample}
              themeId={draftTheme.id}
              customThemes={[draftTheme]}
              badgeStyle={draftTheme.recommendedBadgeStyle}
              density="compact"
              showBanner
              variant="full"
              sections={[
                { id: 'header', label: 'Header', description: '', enabled: true },
                { id: 'intro', label: 'Intro', description: '', enabled: true },
                { id: 'badges', label: 'Badges', description: '', enabled: true },
                { id: 'stats', label: 'Stats', description: '', enabled: true },
                { id: 'activity', label: 'Activity', description: '', enabled: true },
              ]}
            />
          ) : (
            <CodeBlock
              code={previewMarkdown}
              label={`${sample.username}/README.md`}
              language="markdown"
              maxHeightClass="max-h-[380px]"
            />
          )}

          <p className="text-[11.5px] text-ink-muted">
            Saved locally to your Theme Gallery. Exported Markdown uses only GitHub-supported HTML
            alignment, shields.io styles, and SVG card parameters.
          </p>
        </div>
      </div>
    </Modal>
  );
}
