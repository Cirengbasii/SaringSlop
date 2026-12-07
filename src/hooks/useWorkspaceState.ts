'use client';

import { useEffect, useMemo, useState } from 'react';
import { compileSpec } from '@/lib/compiler';
import { auditResultToSpec, localScanToSpec } from '@/lib/githubParser';
import { applyWarningFix, lintSpec } from '@/lib/linter';
import { DEFAULT_SPEC } from '@/lib/presets';
import { createDefaultBYOK, isProviderReady } from '@/lib/providers';
import {
  deleteDraftItem, loadActiveSpec, loadBYOKSettings, loadLocalFolder, loadLocale,
  loadSavedDrafts, saveActiveSpec, saveBYOKSettings, saveDraftItem, saveLocalFolder, saveLocale,
} from '@/lib/storage';
import { estimateTokens, estimateTotalKitTokens } from '@/lib/tokens';
import { exportAgentKitZip } from '@/lib/zipExporter';
import type {
  BYOKSettings, CompiledFileKey, CompiledKit, GitHubAuditResult, LintWarning,
  Locale, LocalScanResult, PresetTemplate, ProjectSpec, SavedDraft, WorkspaceView,
} from '@/types/spec';

export function useWorkspaceState() {
  const [locale, setLocaleState] = useState<Locale>('id');
  const [localFolderPath, setLocalFolderState] = useState('');
  const [spec, setSpec] = useState<ProjectSpec>(DEFAULT_SPEC);
  const [hydrated, setHydrated] = useState(false);
  const [activeView, setActiveView] = useState<WorkspaceView>('builder');
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3 | 4>(1);
  const [activeFile, setActiveFile] = useState<CompiledFileKey>('AGENTS.md');
  const [overrides, setOverrides] = useState<Partial<CompiledKit>>({});
  const [isAiEnhanced, setIsAiEnhanced] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [byokSettings, setByokSettings] = useState<BYOKSettings>(() => createDefaultBYOK('9router'));
  const [drafts, setDrafts] = useState<SavedDraft[]>([]);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [enhanceError, setEnhanceError] = useState<string | null>(null);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [draftsOpen, setDraftsOpen] = useState(false);

  useEffect(() => {
    setLocaleState(loadLocale());
    setLocalFolderState(loadLocalFolder());
    const savedSpec = loadActiveSpec();
    if (savedSpec) setSpec(savedSpec);
    setByokSettings(loadBYOKSettings());
    setDrafts(loadSavedDrafts());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) saveActiveSpec(spec);
  }, [hydrated, spec]);

  const compiledBase = useMemo(() => compileSpec(spec), [spec]);
  const kit = useMemo<CompiledKit>(() => ({ ...compiledBase, ...overrides }), [compiledBase, overrides]);
  const lintReport = useMemo(() => lintSpec(spec, locale), [spec, locale]);
  const agentsTokens = useMemo(() => estimateTokens(kit['AGENTS.md']), [kit]);
  const totalKitTokens = useMemo(() => estimateTotalKitTokens(kit), [kit]);

  const setLocale = (next: Locale) => { setLocaleState(next); saveLocale(next); };
  const setLocalFolderPath = (path: string) => { setLocalFolderState(path); saveLocalFolder(path); };

  const updateSpec = (next: ProjectSpec) => {
    setSpec(next);
    setOverrides({});
    setIsAiEnhanced(false);
    setEnhanceError(null);
  };

  const handleApplyPreset = (preset: PresetTemplate) => {
    updateSpec(preset.spec);
    setActiveView('builder');
  };

  const handleApplyAudit = (audit: GitHubAuditResult) => {
    updateSpec(auditResultToSpec(audit, spec));
    setActiveView('builder');
    setWizardStep(1);
  };

  const handleApplyLocalScan = (scan: LocalScanResult) => {
    setLocalFolderPath(scan.folderPath);
    updateSpec(localScanToSpec(scan, spec));
    setActiveView('builder');
    setWizardStep(1);
  };

  const handleApplyPolishedSpec = (next: ProjectSpec) => updateSpec(next);
  const handleFixWarning = (warning: LintWarning) => updateSpec(applyWarningFix(spec, warning));

  const handleEnhance = async () => {
    if (!isProviderReady(byokSettings)) {
      setSettingsOpen(true);
      return;
    }
    setIsEnhancing(true);
    setEnhanceError(null);
    try {
      const res = await fetch('/api/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          provider: byokSettings.provider,
          apiKey: byokSettings.apiKey,
          baseUrl: byokSettings.baseUrl,
          model: byokSettings.model,
          spec,
          currentFiles: kit,
        }),
      });
      const data: { files?: CompiledKit; error?: string } = await res.json();
      if (!res.ok || !data.files) {
        setEnhanceError(data.error || 'AI enhancement failed. Check your provider URL, model, or API key.');
      } else {
        setOverrides(data.files);
        setIsAiEnhanced(true);
      }
    } catch {
      setEnhanceError('Network error while contacting the local AI enhancement endpoint.');
    } finally {
      setIsEnhancing(false);
    }
  };

  return {
    locale, setLocale, localFolderPath, setLocalFolderPath,
    spec, activeView, setActiveView, wizardStep, setWizardStep,
    activeFile, setActiveFile, overrides, isAiEnhanced, searchQuery, setSearchQuery,
    byokSettings, drafts, isEnhancing, enhanceError, settingsOpen, setSettingsOpen,
    draftsOpen, setDraftsOpen, kit, lintReport, agentsTokens, totalKitTokens,
    updateSpec, handleApplyPreset, handleApplyAudit, handleApplyLocalScan,
    handleApplyPolishedSpec, handleFixWarning, handleEnhance,
    handleEditFile: (file: CompiledFileKey, content: string) => setOverrides((p) => ({ ...p, [file]: content })),
    handleResetOverrides: () => { setOverrides({}); setIsAiEnhanced(false); },
    handleSaveByok: (next: BYOKSettings) => { setByokSettings(next); saveBYOKSettings(next); },
    handleSaveDraft: (label: string) => setDrafts(saveDraftItem(label, spec)),
    handleLoadDraft: (draft: SavedDraft) => updateSpec(draft.spec),
    handleDeleteDraft: (id: string) => setDrafts(deleteDraftItem(id)),
    handleDownloadZip: () => { void exportAgentKitZip(spec.projectName, kit); },
  };
}
