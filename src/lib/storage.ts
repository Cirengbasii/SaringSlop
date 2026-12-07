import type { AIProvider, BYOKSettings, Locale, ProjectSpec, ProjectType, SavedDraft } from '@/types/spec';
import { createDefaultBYOK, PROVIDER_CATALOG } from '@/lib/providers';

const BYOK_KEY = 'saringslop_byok_v1';
const DRAFTS_KEY = 'saringslop_drafts_v1';
const ACTIVE_SPEC_KEY = 'saringslop_active_spec_v1';
const LOCALE_KEY = 'saringslop_locale_v1';
const LOCAL_FOLDER_KEY = 'saringslop_local_folder_v1';

const VALID_TYPES: ProjectType[] = [
  'Web App', 'Web SaaS', 'Landing Page', 'Mobile App',
  'Desktop / Local Tool', 'API / Backend', 'CLI / Script', 'Browser Extension / Bot',
];

const hasStorage = (): boolean => typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';

function readStr(key: string, fallback: string): string {
  if (!hasStorage()) return fallback;
  try {
    return window.localStorage.getItem(key) ?? fallback;
  } catch {
    return fallback;
  }
}

function writeStr(key: string, value: string): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota or private-mode write errors gracefully.
  }
}

function readJson<T>(key: string, fallback: T): T {
  const raw = readStr(key, '');
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function normalizeSpec(raw: ProjectSpec): ProjectSpec {
  const rawType: unknown = raw.archetype;
  const mapped: ProjectType =
    rawType === 'CLI / DevTool'
      ? 'CLI / Script'
      : typeof rawType === 'string' && VALID_TYPES.includes(rawType as ProjectType)
        ? (rawType as ProjectType)
        : 'Web App';
  return { ...raw, archetype: mapped };
}

export const loadLocale = (): Locale => (readStr(LOCALE_KEY, 'id') === 'en' ? 'en' : 'id');
export const saveLocale = (locale: Locale): void => writeStr(LOCALE_KEY, locale);
export const loadLocalFolder = (): string => readStr(LOCAL_FOLDER_KEY, '');
export const saveLocalFolder = (path: string): void => writeStr(LOCAL_FOLDER_KEY, path.trim());

export function loadBYOKSettings(): BYOKSettings {
  const parsed = readJson<Partial<BYOKSettings>>(BYOK_KEY, {});
  const isKnown = typeof parsed.provider === 'string' && parsed.provider in PROVIDER_CATALOG;
  const provider: AIProvider = isKnown ? (parsed.provider as AIProvider) : '9router';
  const defaults = createDefaultBYOK(provider);
  return {
    provider,
    apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : defaults.apiKey,
    baseUrl: typeof parsed.baseUrl === 'string' && parsed.baseUrl.trim() ? parsed.baseUrl : defaults.baseUrl,
    model: typeof parsed.model === 'string' && parsed.model.trim() ? parsed.model : defaults.model,
  };
}

export function saveBYOKSettings(settings: BYOKSettings): void {
  writeStr(BYOK_KEY, JSON.stringify(settings));
}

export function loadSavedDrafts(): SavedDraft[] {
  const parsed = readJson<unknown>(DRAFTS_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed
    .filter(
      (item): item is SavedDraft =>
        typeof item === 'object' && item !== null &&
        typeof (item as SavedDraft).id === 'string' &&
        typeof (item as SavedDraft).name === 'string' &&
        typeof (item as SavedDraft).spec === 'object' && (item as SavedDraft).spec !== null,
    )
    .map((draft) => ({ ...draft, spec: normalizeSpec(draft.spec) }));
}

export function saveDraftItem(name: string, spec: ProjectSpec): SavedDraft[] {
  const existing = loadSavedDrafts();
  const trimmedName = name.trim() || spec.projectName.trim() || 'Untitled Spec';
  const id = typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
    ? crypto.randomUUID()
    : `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const updated = [{ id, name: trimmedName, updatedAt: new Date().toISOString(), spec: normalizeSpec(spec) }, ...existing].slice(0, 20);
  writeStr(DRAFTS_KEY, JSON.stringify(updated));
  return updated;
}

export function deleteDraftItem(id: string): SavedDraft[] {
  const updated = loadSavedDrafts().filter((draft) => draft.id !== id);
  writeStr(DRAFTS_KEY, JSON.stringify(updated));
  return updated;
}

export function loadActiveSpec(): ProjectSpec | null {
  const parsed = readJson<unknown>(ACTIVE_SPEC_KEY, null);
  if (typeof parsed === 'object' && parsed !== null && typeof (parsed as ProjectSpec).projectName === 'string' && Array.isArray((parsed as ProjectSpec).techStack)) {
    return normalizeSpec(parsed as ProjectSpec);
  }
  return null;
}

export function saveActiveSpec(spec: ProjectSpec): void {
  writeStr(ACTIVE_SPEC_KEY, JSON.stringify(normalizeSpec(spec)));
}
