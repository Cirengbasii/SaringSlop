'use client';

import React, { useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { COMPILED_FILE_KEYS } from '@/lib/compiler';
import { getCopy } from '@/lib/i18n';
import { estimateTokens } from '@/lib/tokens';
import { CodePreview } from '@/components/preview/CodePreview';
import { OutputToolbar } from '@/components/preview/OutputToolbar';
import type { CompiledFileKey, CompiledKit, Locale } from '@/types/spec';

interface OutputTabsProps {
  locale: Locale;
  kit: CompiledKit;
  activeFile: CompiledFileKey;
  onSelectFile: (file: CompiledFileKey) => void;
  onEditFile: (file: CompiledFileKey, content: string) => void;
  onResetOverrides: () => void;
  hasOverrides: boolean;
  isAiEnhanced: boolean;
  isEnhancing: boolean;
  enhanceError: string | null;
  onEnhance: () => void;
  onWriteLocal: () => void;
  onDownloadZip: () => void;
  searchQuery: string;
}

const FILE_LABELS: Record<CompiledFileKey, string> = {
  'AGENTS.md': 'AGENTS.md',
  'CLAUDE.md': 'CLAUDE.md',
  'GEMINI.md': 'GEMINI.md',
  '.cursor/rules/architecture.mdc': 'architecture.mdc',
  '.windsurfrules': '.windsurfrules',
  '.github/copilot-instructions.md': 'copilot.md',
  'PROMPTS.md': 'PROMPTS.md',
  'TASKLIST.md': 'TASKLIST.md',
};

export function OutputTabs({
  locale, kit, activeFile, onSelectFile, onEditFile, onResetOverrides, hasOverrides,
  isAiEnhanced, isEnhancing, enhanceError, onEnhance, onWriteLocal, onDownloadZip, searchQuery,
}: OutputTabsProps) {
  const copy = getCopy(locale);
  const [mode, setMode] = useState<'preview' | 'edit'>('preview');
  const [copied, setCopied] = useState(false);

  const activeContent = kit[activeFile] ?? '';
  const lineCount = activeContent ? activeContent.split('\n').length : 0;
  const activeTokens = estimateTokens(activeContent).tokens;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable in restricted contexts.
    }
  };

  return (
    <section className="bg-[#18191C] text-[#F8F8FA] rounded-[24px] p-5 lg:p-6 flex flex-col">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
        <div className="flex flex-wrap items-center gap-1.5 flex-1 min-w-0" role="tablist" aria-label="Compiled files">
          {COMPILED_FILE_KEYS.map((key) => {
            const active = activeFile === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                title={key}
                onClick={() => onSelectFile(key)}
                className={`rounded-full px-3 py-1.5 text-xs font-mono font-semibold transition-colors ${
                  active ? 'bg-white text-[#18191C]' : 'bg-[#25272C] text-[#9CA0AB] hover:text-white'
                }`}
              >
                {FILE_LABELS[key]}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-7 rounded-full bg-[#D2F159]" />
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#9CA0AB]">{copy.output.lines}</span>
              <span className="font-display text-sm font-bold tabular-nums">{lineCount}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-1.5 h-7 rounded-full bg-[#7FE7D6]" />
            <div>
              <span className="block text-[10px] uppercase tracking-wider text-[#9CA0AB]">{copy.output.tokens}</span>
              <span className="font-display text-sm font-bold tabular-nums">~{activeTokens}</span>
            </div>
          </div>
        </div>
      </div>

      <OutputToolbar
        locale={locale}
        mode={mode}
        onModeChange={setMode}
        isAiEnhanced={isAiEnhanced}
        hasOverrides={hasOverrides}
        onResetOverrides={onResetOverrides}
        isEnhancing={isEnhancing}
        onEnhance={onEnhance}
        copied={copied}
        onCopy={() => { void handleCopy(); }}
        onWriteLocal={onWriteLocal}
        onDownloadZip={onDownloadZip}
      />

      {enhanceError && (
        <div className="flex items-center gap-2 rounded-2xl bg-red-500/15 border border-red-400/30 px-3.5 py-2.5 text-xs text-red-200 mb-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{enhanceError}</span>
        </div>
      )}

      {mode === 'edit' ? (
        <textarea
          value={activeContent}
          onChange={(e) => onEditFile(activeFile, e.target.value)}
          spellCheck={false}
          aria-label={`Edit ${activeFile}`}
          className="h-[460px] w-full rounded-2xl bg-[#131417] border border-white/[0.08] p-4 font-mono text-xs leading-relaxed text-[#F8F8FA] scroll-dark focus:outline-none focus:border-[#D2F159] resize-none"
        />
      ) : (
        <CodePreview content={activeContent} searchQuery={searchQuery} />
      )}
    </section>
  );
}
