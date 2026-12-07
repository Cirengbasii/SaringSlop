'use client';

import React from 'react';
import { SlidersHorizontal, GitBranch } from 'lucide-react';
import { Sidebar } from '@/components/Sidebar';
import { TopBar } from '@/components/TopBar';
import { SettingsModal } from '@/components/SettingsModal';
import { SavedDraftsModal } from '@/components/SavedDraftsModal';
import { WizardForm } from '@/components/wizard/WizardForm';
import { RepoAuditor } from '@/components/wizard/RepoAuditor';
import { QualityPanel } from '@/components/preview/QualityPanel';
import { OutputTabs } from '@/components/preview/OutputTabs';
import { useWorkspaceState } from '@/hooks/useWorkspaceState';

export default function HomePage() {
  const ws = useWorkspaceState();
  const hasApiKey = Boolean(ws.byokSettings.apiKey.trim());
  const providerLabel = ws.byokSettings.provider === 'gemini' ? 'Gemini' : 'OpenRouter';

  return (
    <div className="min-h-screen bg-[#18191C] p-2.5 lg:p-3.5 flex flex-col lg:flex-row gap-2.5">
      <Sidebar
        activeView={ws.activeView}
        onSelectView={ws.setActiveView}
        onOpenDrafts={() => ws.setDraftsOpen(true)}
        onOpenSettings={() => ws.setSettingsOpen(true)}
        warningCount={ws.lintReport.warnings.length}
        draftCount={ws.drafts.length}
        hasApiKey={hasApiKey}
        providerLabel={providerLabel}
      />

      <main className="bg-[#ECECEE] rounded-[28px] p-5 lg:p-7 flex-1 min-w-0">
        <TopBar
          spec={ws.spec}
          searchQuery={ws.searchQuery}
          onSearchChange={ws.setSearchQuery}
          onApplyPreset={ws.handleApplyPreset}
          onOpenDrafts={() => ws.setDraftsOpen(true)}
          onOpenSettings={() => ws.setSettingsOpen(true)}
          hasApiKey={hasApiKey}
        />

        <div className="flex flex-wrap items-end justify-between gap-4 mb-5">
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#141518]">
              Anti-Slop Context Compiler
            </h1>
            <p className="text-xs sm:text-sm text-[#6E717A] mt-0.5">
              Synthesize deterministic <span className="font-mono text-[#141518]">AGENTS.md</span>,{' '}
              <span className="font-mono text-[#141518]">CLAUDE.md</span>,{' '}
              <span className="font-mono text-[#141518]">GEMINI.md</span> & Cursor rules before writing a single line of code.
            </p>
          </div>

          <div className="inline-flex items-center rounded-full bg-white border border-black/[0.05] p-1 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
            <button
              type="button"
              onClick={() => ws.setActiveView('builder')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                ws.activeView !== 'auditor'
                  ? 'bg-[#18191C] text-white'
                  : 'text-[#6E717A] hover:text-[#141518]'
              }`}
            >
              <SlidersHorizontal className="w-3.5 h-3.5" />
              From Scratch
            </button>
            <button
              type="button"
              onClick={() => ws.setActiveView('auditor')}
              className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                ws.activeView === 'auditor'
                  ? 'bg-[#18191C] text-white'
                  : 'text-[#6E717A] hover:text-[#141518]'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              Audit GitHub
            </button>
          </div>
        </div>

        <QualityPanel
          lintReport={ws.lintReport}
          agentsTokens={ws.agentsTokens}
          totalKitTokens={ws.totalKitTokens}
          onFixWarning={ws.handleFixWarning}
          expanded={ws.activeView === 'linter'}
        />

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
          {ws.activeView !== 'kit' && (
            <div className={ws.activeView === 'linter' ? 'xl:col-span-5' : 'xl:col-span-5'}>
              {ws.activeView === 'auditor' ? (
                <RepoAuditor onApplyAudit={ws.handleApplyAudit} />
              ) : (
                <WizardForm
                  step={ws.wizardStep}
                  onStepChange={ws.setWizardStep}
                  spec={ws.spec}
                  onChange={ws.updateSpec}
                  lintReport={ws.lintReport}
                />
              )}
            </div>
          )}

          <div className={ws.activeView === 'kit' ? 'xl:col-span-12' : 'xl:col-span-7'}>
            <OutputTabs
              kit={ws.kit}
              activeFile={ws.activeFile}
              onSelectFile={ws.setActiveFile}
              onEditFile={ws.handleEditFile}
              onResetOverrides={ws.handleResetOverrides}
              hasOverrides={Object.keys(ws.overrides).length > 0}
              isAiEnhanced={ws.isAiEnhanced}
              isEnhancing={ws.isEnhancing}
              enhanceError={ws.enhanceError}
              onEnhance={() => { void ws.handleEnhance(); }}
              onDownloadZip={ws.handleDownloadZip}
              searchQuery={ws.searchQuery}
            />
          </div>
        </div>
      </main>

      <SettingsModal
        isOpen={ws.settingsOpen}
        settings={ws.byokSettings}
        onSave={ws.handleSaveByok}
        onClose={() => ws.setSettingsOpen(false)}
      />

      <SavedDraftsModal
        isOpen={ws.draftsOpen}
        currentSpec={ws.spec}
        drafts={ws.drafts}
        onSaveDraft={ws.handleSaveDraft}
        onLoadDraft={ws.handleLoadDraft}
        onDeleteDraft={ws.handleDeleteDraft}
        onClose={() => ws.setDraftsOpen(false)}
      />
    </div>
  );
}
