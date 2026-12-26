import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BLANK_PROFILE_TEMPLATE,
  SAMPLE_PROFILE,
  SECONDARY_SAMPLE_PROFILE,
} from '../data/sampleProfiles';
import { DEFAULT_SECTIONS, getThemeById } from '../data/themes';
import { resolveRealityConfig } from '../lib/portfolioAdapter';
import type {
  BadgeStyle,
  CustomSection,
  GraphConfig,
  LayoutDensity,
  ProfileData,
  ReadmeState,
  SavedProfile,
  SectionConfig,
  SectionId,
  SocialLink,
  StatsConfig,
  WorkspacePreferences,
} from '../types/profile';
import type { RealitySceneConfig } from '../types/reality';

const WORKSPACE_STORAGE_KEY = 'profilecraft_workspace_v2';
const LEGACY_STORAGE_KEY = 'profilecraft_state_v1';
const MAX_HISTORY = 50;

interface StoredWorkspace {
  activeProfileId: string;
  profiles: SavedProfile[];
  preferences: WorkspacePreferences;
}

const DEFAULT_PREFERENCES: WorkspacePreferences = {
  defaultPreviewMode: 'desktop',
  showStatsAttribution: true,
  autoSaveHint: true,
};

function makeId(prefix: string): string {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function hydrateProfileData(partial?: Partial<ProfileData>): ProfileData {
  return {
    ...SAMPLE_PROFILE,
    ...partial,
    socialLinks: Array.isArray(partial?.socialLinks)
      ? partial.socialLinks
      : SAMPLE_PROFILE.socialLinks,
    customSections: Array.isArray(partial?.customSections)
      ? partial.customSections
      : SAMPLE_PROFILE.customSections,
    statsConfig: {
      ...SAMPLE_PROFILE.statsConfig,
      ...partial?.statsConfig,
    },
    graphConfig: {
      ...SAMPLE_PROFILE.graphConfig,
      ...partial?.graphConfig,
    },
  };
}

function hydrateSections(
  rawSections: SectionConfig[] | undefined,
  customSections: CustomSection[]
): SectionConfig[] {
  const existing = Array.isArray(rawSections) && rawSections.length > 0 ? [...rawSections] : [...DEFAULT_SECTIONS];
  const ids = new Set(existing.map((s) => s.id));

  // Ensure newer built-in sections (about, socials) exist when migrating older saves.
  for (const def of DEFAULT_SECTIONS) {
    if (!ids.has(def.id)) {
      const insertAt = def.id === 'about' ? Math.min(2, existing.length) : existing.length;
      existing.splice(insertAt, 0, { ...def });
      ids.add(def.id);
    }
  }

  // Ensure every custom section has a matching entry in sections list.
  for (const cs of customSections) {
    const cid: SectionId = `custom:${cs.id}`;
    if (!ids.has(cid)) {
      existing.push({
        id: cid,
        label: cs.title || 'Custom section',
        description: 'Custom Markdown block',
        enabled: true,
        custom: true,
      });
      ids.add(cid);
    }
  }

  return existing.filter((s) => {
    if (!s.id.startsWith('custom:')) return true;
    const rawId = s.id.slice('custom:'.length);
    return customSections.some((cs) => cs.id === rawId);
  });
}

function hydrateReadmeState(raw?: Partial<ReadmeState>): ReadmeState {
  const profile = hydrateProfileData(raw?.profile);
  const rawThemeId = raw?.themeId;
  const themeId = rawThemeId
    ? rawThemeId.startsWith('custom-')
      ? rawThemeId
      : getThemeById(rawThemeId).id
    : 'midnight';
  return {
    profile,
    themeId,
    badgeStyle: raw?.badgeStyle ?? getThemeById(themeId).recommendedBadgeStyle,
    density: raw?.density ?? 'comfortable',
    accentOverride: raw?.accentOverride ?? null,
    sections: hydrateSections(raw?.sections, profile.customSections),
    reality: resolveRealityConfig(raw?.reality),
  };
}

function buildInitialWorkspace(): StoredWorkspace {
  const now = new Date().toISOString();
  const primaryData = hydrateReadmeState({
    profile: SAMPLE_PROFILE,
    themeId: 'aurora',
    badgeStyle: 'minimal',
    density: 'comfortable',
    accentOverride: null,
    sections: DEFAULT_SECTIONS.map((s) =>
      s.id === 'about' || s.id === 'socials' ? { ...s, enabled: true } : s
    ),
  });

  const secondaryData = hydrateReadmeState({
    profile: SECONDARY_SAMPLE_PROFILE,
    themeId: 'terminal',
    badgeStyle: 'outline',
    density: 'comfortable',
    accentOverride: null,
    sections: DEFAULT_SECTIONS.map((s) =>
      s.id === 'about' || s.id === 'socials' ? { ...s, enabled: true } : s
    ),
  });

  try {
    const savedV2 = window.localStorage.getItem(WORKSPACE_STORAGE_KEY);
    if (savedV2) {
      const parsed = JSON.parse(savedV2) as Partial<StoredWorkspace>;
      if (Array.isArray(parsed.profiles) && parsed.profiles.length > 0) {
        const profiles = parsed.profiles.map((p) => ({
          id: p.id || makeId('prof'),
          label: p.label || p.data?.profile?.name || 'Untitled Profile',
          updatedAt: p.updatedAt || now,
          data: hydrateReadmeState(p.data),
        }));
        const activeId = profiles.some((p) => p.id === parsed.activeProfileId)
          ? (parsed.activeProfileId as string)
          : profiles[0].id;
        return {
          activeProfileId: activeId,
          profiles,
          preferences: { ...DEFAULT_PREFERENCES, ...parsed.preferences },
        };
      }
    }

    // Seamless migration from v1 single-profile localStorage state.
    const savedV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
    if (savedV1) {
      const parsedV1 = JSON.parse(savedV1) as Partial<ReadmeState>;
      const migrated = hydrateReadmeState(parsedV1);
      return {
        activeProfileId: 'profile-primary',
        profiles: [
          {
            id: 'profile-primary',
            label: migrated.profile.name || 'Primary Profile',
            updatedAt: now,
            data: migrated,
          },
          {
            id: 'profile-systems',
            label: 'Systems Logbook',
            updatedAt: now,
            data: secondaryData,
          },
        ],
        preferences: DEFAULT_PREFERENCES,
      };
    }
  } catch {
    // Ignore storage read errors.
  }

  return {
    activeProfileId: 'profile-primary',
    profiles: [
      {
        id: 'profile-primary',
        label: 'Maya Lin — Editorial',
        updatedAt: now,
        data: primaryData,
      },
      {
        id: 'profile-systems',
        label: 'Daniel Okafor — Terminal',
        updatedAt: now,
        data: secondaryData,
      },
    ],
    preferences: DEFAULT_PREFERENCES,
  };
}

export function useWorkspaceState() {
  const [workspace, setWorkspace] = useState<StoredWorkspace>(buildInitialWorkspace);
  const [past, setPast] = useState<ReadmeState[]>([]);
  const [future, setFuture] = useState<ReadmeState[]>([]);
  const [lastSavedAt, setLastSavedAt] = useState<string>(() => new Date().toISOString());

  const activeProfile = useMemo(
    () =>
      workspace.profiles.find((p) => p.id === workspace.activeProfileId) ?? workspace.profiles[0],
    [workspace]
  );

  const state = activeProfile.data;
  const activeProfileIdRef = useRef(activeProfile.id);
  activeProfileIdRef.current = activeProfile.id;

  // Persist workspace safely to localStorage.
  useEffect(() => {
    try {
      window.localStorage.setItem(WORKSPACE_STORAGE_KEY, JSON.stringify(workspace));
      setLastSavedAt(new Date().toISOString());
    } catch {
      // Storage may be unavailable or full.
    }
  }, [workspace]);

  const applyMutation = useCallback(
    (updater: (prev: ReadmeState) => ReadmeState, recordHistory = true) => {
      setWorkspace((ws) => {
        const current = ws.profiles.find((p) => p.id === ws.activeProfileId) ?? ws.profiles[0];
        const nextData = updater(current.data);
        if (nextData === current.data) return ws;

        if (recordHistory) {
          setPast((prevPast) => [...prevPast.slice(-(MAX_HISTORY - 1)), current.data]);
          setFuture([]);
        }

        const now = new Date().toISOString();
        const shouldSyncLabel =
          nextData.profile.name !== current.data.profile.name &&
          (current.label === current.data.profile.name ||
            current.label.startsWith(`${current.data.profile.name} —`) ||
            current.label === 'Untitled Profile');

        return {
          ...ws,
          profiles: ws.profiles.map((p) =>
            p.id === current.id
              ? {
                  ...p,
                  label: shouldSyncLabel ? (nextData.profile.name.trim() || p.label) : p.label,
                  data: nextData,
                  updatedAt: now,
                }
              : p
          ),
        };
      });
    },
    []
  );

  const undo = useCallback(() => {
    setPast((prevPast) => {
      if (prevPast.length === 0) return prevPast;
      const previous = prevPast[prevPast.length - 1];
      setWorkspace((ws) => {
        const current = ws.profiles.find((p) => p.id === ws.activeProfileId) ?? ws.profiles[0];
        setFuture((prevFuture) => [current.data, ...prevFuture.slice(0, MAX_HISTORY - 1)]);
        return {
          ...ws,
          profiles: ws.profiles.map((p) =>
            p.id === current.id
              ? { ...p, data: previous, updatedAt: new Date().toISOString() }
              : p
          ),
        };
      });
      return prevPast.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setFuture((prevFuture) => {
      if (prevFuture.length === 0) return prevFuture;
      const next = prevFuture[0];
      setWorkspace((ws) => {
        const current = ws.profiles.find((p) => p.id === ws.activeProfileId) ?? ws.profiles[0];
        setPast((prevPast) => [...prevPast.slice(-(MAX_HISTORY - 1)), current.data]);
        return {
          ...ws,
          profiles: ws.profiles.map((p) =>
            p.id === current.id ? { ...p, data: next, updatedAt: new Date().toISOString() } : p
          ),
        };
      });
      return prevFuture.slice(1);
    });
  }, []);

  // Theme & appearance actions (accepts custom themes as well as built-ins)
  const setThemeId = useCallback(
    (themeId: string, themeOverride?: { recommendedBadgeStyle?: BadgeStyle }) => {
      applyMutation((prev) => ({
        ...prev,
        themeId,
        badgeStyle:
          themeOverride?.recommendedBadgeStyle ??
          getThemeById(themeId).recommendedBadgeStyle,
        accentOverride: null,
      }));
    },
    [applyMutation]
  );

  const setBadgeStyle = useCallback(
    (badgeStyle: BadgeStyle) => applyMutation((prev) => ({ ...prev, badgeStyle })),
    [applyMutation]
  );

  const setDensity = useCallback(
    (density: LayoutDensity) => applyMutation((prev) => ({ ...prev, density })),
    [applyMutation]
  );

  const setAccentOverride = useCallback(
    (accentOverride: string | null) => applyMutation((prev) => ({ ...prev, accentOverride })),
    [applyMutation]
  );

  const updateRealityConfig = useCallback(
    (patch: Partial<RealitySceneConfig>) =>
      applyMutation((prev) => ({
        ...prev,
        reality: {
          ...resolveRealityConfig(prev.reality),
          ...patch,
        },
      })),
    [applyMutation]
  );

  // Profile fields
  const updateProfile = useCallback(
    (patch: Partial<ProfileData>) =>
      applyMutation((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...patch },
      })),
    [applyMutation]
  );

  const replaceProfile = useCallback(
    (profile: ProfileData) =>
      applyMutation((prev) => {
        const hydrated = hydrateProfileData(profile);
        return {
          ...prev,
          profile: hydrated,
          sections: hydrateSections(prev.sections, hydrated.customSections),
        };
      }),
    [applyMutation]
  );

  const updateStatsConfig = useCallback(
    (patch: Partial<StatsConfig>) =>
      applyMutation((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          statsConfig: { ...prev.profile.statsConfig, ...patch },
        },
      })),
    [applyMutation]
  );

  const updateGraphConfig = useCallback(
    (patch: Partial<GraphConfig>) =>
      applyMutation((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          graphConfig: { ...prev.profile.graphConfig, ...patch },
        },
      })),
    [applyMutation]
  );

  const toggleTech = useCallback(
    (techId: string) =>
      applyMutation((prev) => {
        const exists = prev.profile.techStack.includes(techId);
        const nextStack = exists
          ? prev.profile.techStack.filter((id) => id !== techId)
          : [...prev.profile.techStack, techId];
        return {
          ...prev,
          profile: { ...prev.profile, techStack: nextStack },
        };
      }),
    [applyMutation]
  );

  // Social links CRUD
  const addSocialLink = useCallback(
    (link?: Partial<Omit<SocialLink, 'id'>>) =>
      applyMutation((prev) => {
        const newLink: SocialLink = {
          id: makeId('soc'),
          platform: link?.platform ?? 'website',
          label: link?.label ?? 'New link',
          url: link?.url ?? 'https://',
        };
        const hasSocials = prev.sections.some((s) => s.id === 'socials');
        const sections = hasSocials
          ? prev.sections.map((s) => (s.id === 'socials' ? { ...s, enabled: true } : s))
          : prev.sections;
        return {
          ...prev,
          sections,
          profile: {
            ...prev.profile,
            socialLinks: [...prev.profile.socialLinks, newLink],
          },
        };
      }),
    [applyMutation]
  );

  const updateSocialLink = useCallback(
    (id: string, patch: Partial<SocialLink>) =>
      applyMutation((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          socialLinks: prev.profile.socialLinks.map((l) => (l.id === id ? { ...l, ...patch } : l)),
        },
      })),
    [applyMutation]
  );

  const removeSocialLink = useCallback(
    (id: string) =>
      applyMutation((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          socialLinks: prev.profile.socialLinks.filter((l) => l.id !== id),
        },
      })),
    [applyMutation]
  );

  // Custom sections CRUD
  const addCustomSection = useCallback(
    (template?: { title: string; content: string }) => {
      const id = makeId('sec');
      const sectionKey: SectionId = `custom:${id}`;
      const title = template?.title ?? 'Custom Section';
      const content =
        template?.content ?? 'Write Markdown here — supports **bold**, *italic*, `code`, links, and lists.';

      applyMutation((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          customSections: [...prev.profile.customSections, { id, title, content }],
        },
        sections: [
          ...prev.sections,
          {
            id: sectionKey,
            label: title,
            description: 'Custom Markdown block',
            enabled: true,
            custom: true,
          },
        ],
      }));
      return sectionKey;
    },
    [applyMutation]
  );

  const updateCustomSection = useCallback(
    (id: string, patch: Partial<Omit<CustomSection, 'id'>>) =>
      applyMutation((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          customSections: prev.profile.customSections.map((cs) =>
            cs.id === id ? { ...cs, ...patch } : cs
          ),
        },
        sections:
          patch.title !== undefined
            ? prev.sections.map((s) =>
                s.id === `custom:${id}` ? { ...s, label: patch.title || 'Custom section' } : s
              )
            : prev.sections,
      })),
    [applyMutation]
  );

  const removeCustomSection = useCallback(
    (id: string) =>
      applyMutation((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          customSections: prev.profile.customSections.filter((cs) => cs.id !== id),
        },
        sections: prev.sections.filter((s) => s.id !== `custom:${id}`),
      })),
    [applyMutation]
  );

  // Section ordering & visibility
  const toggleSection = useCallback(
    (id: SectionId) =>
      applyMutation((prev) => ({
        ...prev,
        sections: prev.sections.map((s) => (s.id === id ? { ...s, enabled: !s.enabled } : s)),
      })),
    [applyMutation]
  );

  const moveSection = useCallback(
    (id: SectionId, direction: 'up' | 'down') =>
      applyMutation((prev) => {
        const idx = prev.sections.findIndex((s) => s.id === id);
        if (idx === -1) return prev;
        const target = direction === 'up' ? idx - 1 : idx + 1;
        if (target < 0 || target >= prev.sections.length) return prev;
        const next = [...prev.sections];
        const [moved] = next.splice(idx, 1);
        next.splice(target, 0, moved);
        return { ...prev, sections: next };
      }),
    [applyMutation]
  );

  const reorderSections = useCallback(
    (sourceId: SectionId, targetId: SectionId, position: 'before' | 'after' = 'before') =>
      applyMutation((prev) => {
        if (sourceId === targetId) return prev;
        const sourceIdx = prev.sections.findIndex((s) => s.id === sourceId);
        if (sourceIdx === -1) return prev;

        const next = [...prev.sections];
        const [moved] = next.splice(sourceIdx, 1);
        const newTargetIdx = next.findIndex((s) => s.id === targetId);
        if (newTargetIdx === -1) return prev;

        const insertIdx = position === 'after' ? newTargetIdx + 1 : newTargetIdx;
        next.splice(insertIdx, 0, moved);
        return { ...prev, sections: next };
      }),
    [applyMutation]
  );

  // Multi-profile management
  const selectProfile = useCallback((id: string) => {
    setWorkspace((ws) => {
      if (!ws.profiles.some((p) => p.id === id)) return ws;
      setPast([]);
      setFuture([]);
      return { ...ws, activeProfileId: id };
    });
  }, []);

  const renameActiveProfile = useCallback((label: string) => {
    const trimmed = label.trim() || 'Untitled Profile';
    setWorkspace((ws) => ({
      ...ws,
      profiles: ws.profiles.map((p) =>
        p.id === ws.activeProfileId
          ? { ...p, label: trimmed, updatedAt: new Date().toISOString() }
          : p
      ),
    }));
  }, []);

  const createProfile = useCallback((preset?: 'blank' | 'maya' | 'daniel') => {
    const id = makeId('prof');
    const source =
      preset === 'maya'
        ? SAMPLE_PROFILE
        : preset === 'daniel'
          ? SECONDARY_SAMPLE_PROFILE
          : BLANK_PROFILE_TEMPLATE;
    const label =
      preset === 'maya'
        ? 'Maya Lin Copy'
        : preset === 'daniel'
          ? 'Daniel Okafor Copy'
          : 'Untitled Profile';

    const newProfile: SavedProfile = {
      id,
      label,
      updatedAt: new Date().toISOString(),
      data: hydrateReadmeState({
        profile: structuredClone(source),
        themeId: preset === 'daniel' ? 'terminal' : 'midnight',
        badgeStyle: preset === 'daniel' ? 'outline' : 'minimal',
        density: 'comfortable',
        accentOverride: null,
        sections: DEFAULT_SECTIONS.map((s) => ({ ...s })),
      }),
    };

    setWorkspace((ws) => ({
      ...ws,
      activeProfileId: id,
      profiles: [newProfile, ...ws.profiles],
    }));
    setPast([]);
    setFuture([]);
    return id;
  }, []);

  const duplicateProfile = useCallback((id: string) => {
    const newId = makeId('prof');
    setWorkspace((ws) => {
      const target = ws.profiles.find((p) => p.id === id);
      if (!target) return ws;
      const copy: SavedProfile = {
        id: newId,
        label: `${target.label} (Copy)`,
        updatedAt: new Date().toISOString(),
        data: structuredClone(target.data),
      };
      return {
        ...ws,
        activeProfileId: newId,
        profiles: [copy, ...ws.profiles],
      };
    });
    setPast([]);
    setFuture([]);
  }, []);

  const deleteProfile = useCallback((id: string) => {
    setWorkspace((ws) => {
      if (ws.profiles.length <= 1) return ws;
      const remaining = ws.profiles.filter((p) => p.id !== id);
      const nextActive = ws.activeProfileId === id ? remaining[0].id : ws.activeProfileId;
      return {
        ...ws,
        activeProfileId: nextActive,
        profiles: remaining,
      };
    });
    setPast([]);
    setFuture([]);
  }, []);

  const updatePreferences = useCallback((patch: Partial<WorkspacePreferences>) => {
    setWorkspace((ws) => ({
      ...ws,
      preferences: { ...ws.preferences, ...patch },
    }));
  }, []);

  const resetActiveProfile = useCallback(() => {
    applyMutation(() =>
      hydrateReadmeState({
        profile: structuredClone(SAMPLE_PROFILE),
        themeId: 'aurora',
        badgeStyle: 'minimal',
        density: 'comfortable',
        accentOverride: null,
        sections: DEFAULT_SECTIONS.map((s) =>
          s.id === 'about' || s.id === 'socials' ? { ...s, enabled: true } : s
        ),
      })
    );
  }, [applyMutation]);

  const resetWorkspaceAll = useCallback(() => {
    try {
      window.localStorage.removeItem(WORKSPACE_STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Ignore storage errors.
    }
    setWorkspace(buildInitialWorkspace());
    setPast([]);
    setFuture([]);
  }, []);

  return {
    workspace,
    activeProfile,
    profiles: workspace.profiles,
    preferences: workspace.preferences,
    state,
    lastSavedAt,
    canUndo: past.length > 0,
    canRedo: future.length > 0,
    undo,
    redo,
    setThemeId,
    setBadgeStyle,
    setDensity,
    setAccentOverride,
    updateRealityConfig,
    updateProfile,
    replaceProfile,
    updateStatsConfig,
    updateGraphConfig,
    toggleTech,
    addSocialLink,
    updateSocialLink,
    removeSocialLink,
    addCustomSection,
    updateCustomSection,
    removeCustomSection,
    toggleSection,
    moveSection,
    reorderSections,
    selectProfile,
    renameActiveProfile,
    createProfile,
    duplicateProfile,
    deleteProfile,
    updatePreferences,
    resetActiveProfile,
    resetWorkspaceAll,
  };
}
