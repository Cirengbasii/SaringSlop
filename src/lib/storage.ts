import type { BYOKSettings, ProjectSpec, SavedDraft } from '@/types/spec';

const BYOK_KEY = 'saringslop_byok_v1';
const DRAFTS_KEY = 'saringslop_drafts_v1';
const ACTIVE_SPEC_KEY = 'saringslop_active_spec_v1';

const DEFAULT_BYOK: BYOKSettings = {
  provider: 'gemini',
  apiKey: '',
  model: 'gemini-2.5-flash',
};

function hasStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readJson<T>(key: string, fallback: T): T {
  if (!hasStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode write errors gracefully.
  }
}

export function loadBYOKSettings(): BYOKSettings {
  const parsed = readJson<Partial<BYOKSettings>>(BYOK_KEY, {});
  const provider = parsed.provider === 'openrouter' ? 'openrouter' : 'gemini';
  return {
    provider,
    apiKey: typeof parsed.apiKey === 'string' ? parsed.apiKey : DEFAULT_BYOK.apiKey,
    model:
      typeof parsed.model === 'string' && parsed.model.trim()
        ? parsed.model
        : DEFAULT_BYOK.model,
  };
}

export function saveBYOKSettings(settings: BYOKSettings): void {
  writeJson(BYOK_KEY, settings);
}

export function loadSavedDrafts(): SavedDraft[] {
  const parsed = readJson<unknown>(DRAFTS_KEY, []);
  if (!Array.isArray(parsed)) return [];
  return parsed.filter(
    (item): item is SavedDraft =>
      typeof item === 'object' &&
      item !== null &&
      typeof (item as SavedDraft).id === 'string' &&
      typeof (item as SavedDraft).name === 'string' &&
      typeof (item as SavedDraft).spec === 'object',
  );
}

export function saveDraftItem(name: string, spec: ProjectSpec): SavedDraft[] {
  const existing = loadSavedDrafts();
  const trimmedName = name.trim() || spec.projectName.trim() || 'Untitled Spec';
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `draft-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

  const nextDraft: SavedDraft = {
    id,
    name: trimmedName,
    updatedAt: new Date().toISOString(),
    spec,
  };

  const updated = [nextDraft, ...existing].slice(0, 20);
  writeJson(DRAFTS_KEY, updated);
  return updated;
}

export function deleteDraftItem(id: string): SavedDraft[] {
  const updated = loadSavedDrafts().filter((draft) => draft.id !== id);
  writeJson(DRAFTS_KEY, updated);
  return updated;
}

export function loadActiveSpec(): ProjectSpec | null {
  const parsed = readJson<unknown>(ACTIVE_SPEC_KEY, null);
  if (
    typeof parsed === 'object' &&
    parsed !== null &&
    typeof (parsed as ProjectSpec).projectName === 'string' &&
    Array.isArray((parsed as ProjectSpec).techStack)
  ) {
    return parsed as ProjectSpec;
  }
  return null;
}

export function saveActiveSpec(spec: ProjectSpec): void {
  writeJson(ACTIVE_SPEC_KEY, spec);
}
