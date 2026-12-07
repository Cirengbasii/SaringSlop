'use client';

import React from 'react';
import { SlidersHorizontal, Wand2, FolderSync, GitBranch } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { SettingsModal } from '@/components/SettingsModal';
import { SavedDraftsModal } from '@/components/SavedDraftsModal';
import { LocalFolderPanel } from '@/components/LocalFolderPanel';
import { IdeaPolisherPanel } from '@/components/IdeaPolisherPanel';
import { FaqPanel } from '@/components/FaqPanel';
import { WizardForm } from '@/components/wizard/WizardForm';
import { RepoAuditor } from '@/components/wizard/RepoAuditor';
import { QualityPanel } from '@/components/preview/QualityPanel';
import { OutputTabs } from '@/components/preview/OutputTabs';
import { useWorkspaceState } from '@/hooks/useWorkspaceState';
import { getCopy } from '@/lib/i18n';
import { isProviderReady, PROVIDER_CATALOG } from '@/lib/providers';
import type { WorkspaceView } from '@/types/spec';

export default function HomePage() {
  const ws = useWorkspaceState();
  const copy = getCopy(ws.locale);
  const providerMeta = PROVIDER_CATALOG[ws.byokSettings.provider] ?? PROVIDER_CATALOG['9router'];
  const providerReady = isProviderReady(ws.byokSettings);

  const quickModes: Array<{ id: WorkspaceView; label: string; icon: React.ReactNode }> = [
    { id: 'builder', label: copy.nav.builder, icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
    { id: 'polisher', label: ws.locale === 'id' ? 'Sulap Ide' : 'Polish Idea', icon: <Wand2 className="w-3.5 h-3.5" /> },
    { id: 'local', label: copy.nav.local, icon: <FolderSync className="w-3.5 h-3.5" /> },
    { id: 'auditor', label: 'GitHub', icon: <GitBranch className="w-3.5 h-3.5" /> },
  ];

  const renderLeftPanel = () => {
    if (ws.activeView === 'polisher') {
      return (
        <IdeaPolisherPanel
          locale={ws.locale}
          currentSpec={ws.spec}
          onApplySpec={ws.handleApplyPolishedSpec}
          onOpenBuilder={() => ws.setActiveView('builder')}
          onOpenKit={() => ws.setActiveView('kit')}
        />
      );
    }
    if (ws.activeView === 'local') {
      return (
        <LocalFolderPanel
          locale={ws.locale}
          folderPath={ws.localFolderPath}
          onFolderPathChange={ws.setLocalFolderPath}
          kit={ws.kit}
          onApplyLocalScan={ws.handleApplyLocalScan}
        />
      );
    }
    if (ws.activeView === 'auditor') {
      return <RepoAuditor locale={ws.locale} onApplyAudit={ws.handleApplyAudit} />;
    }
    return (
      <WizardForm
        locale={ws.locale}
        step={ws.wizardStep}
        onStepChange={ws.setWizardStep}
        spec={ws.spec}
        onChange={ws.updateSpec}
        lintReport={ws.lintReport}
      />
    );
  };

  return (
    <div className="min-h-screen bg-[#18191C] p-2.5 lg:p-3.5 flex flex-col lg:flex-row gap-2.5">
      <Sidebar
        locale={ws.locale} activeView={ws.activeView} onSelectView={ws.setActiveView}
        onOpenDrafts={() => ws.setDraftsOpen(true)} onOpenSettings={() => ws.setSettingsOpen(true)}
        warningCount={ws.lintReport.warnings.length} draftCount={ws.drafts.length}
        providerReady={providerReady} providerLabel={providerMeta.shortLabel}
      />

      <main className="bg-[#ECECEE] rounded-[28px] p-5 lg:p-7 flex-1 min-w-0">
        <TopBar
          locale={ws.locale} onToggleLocale={ws.setLocale} spec={ws.spec}
          searchQuery={ws.searchQuery} onSearchChange={ws.setSearchQuery}
          onApplyPreset={ws.handleApplyPreset} onOpenDrafts={() => ws.setDraftsOpen(true)}
          onOpenSettings={() => ws.setSettingsOpen(true)}
          providerReady={providerReady} providerLabel={providerMeta.shortLabel}
        />

        {ws.activeView === 'faq' ? (
          <FaqPanel
            locale={ws.locale}
            onStartPolisher={() => ws.setActiveView('polisher')}
            onOpenLocal={() => ws.setActiveView('local')}
            onOpenSettings={() => ws.setSettingsOpen(true)}
          />
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
              <div>
                <h1 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#141518]">{copy.heroTitle}</h1>
                <p className="text-xs sm:text-sm text-[#6E717A] mt-0.5 max-w-2xl">{copy.heroSubtitle}</p>
              </div>
              <div className="inline-flex flex-wrap items-center rounded-full bg-white border border-black/[0.05] p-1 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
                {quickModes.map((mode) => {
                  const active = ws.activeView === mode.id || (mode.id === 'builder' && (ws.activeView === 'linter' || ws.activeView === 'kit'));
                  return (
                    <button key={mode.id} type="button" onClick={() => ws.setActiveView(mode.id)} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${active ? 'bg-[#18191C] text-white' : 'text-[#6E717A] hover:text-[#141518]'}`}>
                      {mode.icon}{mode.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <QualityPanel
              locale={ws.locale} lintReport={ws.lintReport} agentsTokens={ws.agentsTokens}
              totalKitTokens={ws.totalKitTokens} onFixWarning={ws.handleFixWarning} expanded={ws.activeView === 'linter'}
            />

            <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
              {ws.activeView !== 'kit' && <div className="xl:col-span-5">{renderLeftPanel()}</div>}
              <div className={ws.activeView === 'kit' ? 'xl:col-span-12' : 'xl:col-span-7'}>
                <OutputTabs
                  locale={ws.locale} kit={ws.kit} activeFile={ws.activeFile} onSelectFile={ws.setActiveFile}
                  onEditFile={ws.handleEditFile} onResetOverrides={ws.handleResetOverrides}
                  hasOverrides={Object.keys(ws.overrides).length > 0} isAiEnhanced={ws.isAiEnhanced}
                  isEnhancing={ws.isEnhancing} enhanceError={ws.enhanceError}
                  onEnhance={() => { void ws.handleEnhance(); }} onWriteLocal={() => ws.setActiveView('local')}
                  onDownloadZip={ws.handleDownloadZip} searchQuery={ws.searchQuery}
                />
              </div>
            </div>
          </>
        )}
      </main>

      <SettingsModal locale={ws.locale} isOpen={ws.settingsOpen} settings={ws.byokSettings} onSave={ws.handleSaveByok} onClose={() => ws.setSettingsOpen(false)} />
      <SavedDraftsModal
        locale={ws.locale} isOpen={ws.draftsOpen} currentSpec={ws.spec} drafts={ws.drafts}
        onSaveDraft={ws.handleSaveDraft} onLoadDraft={ws.handleLoadDraft}
        onDeleteDraft={ws.handleDeleteDraft} onClose={() => ws.setDraftsOpen(false)}
      />
    </div>
  );
}
