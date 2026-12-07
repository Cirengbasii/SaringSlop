'use client';

import React from 'react';
import { Search, BookmarkPlus, Cpu, GitBranch, X, HardDrive } from 'lucide-react';
import { getCopy } from '@/lib/i18n';
import { PRESET_TEMPLATES } from '@/lib/presets';
import type { Locale, PresetTemplate, ProjectSpec } from '@/types/spec';

interface TopBarProps {
  locale: Locale;
  onToggleLocale: (next: Locale) => void;
  spec: ProjectSpec;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onApplyPreset: (preset: PresetTemplate) => void;
  onOpenDrafts: () => void;
  onOpenSettings: () => void;
  providerReady: boolean;
  providerLabel: string;
}

export function TopBar({
  locale, onToggleLocale, spec, searchQuery, onSearchChange,
  onApplyPreset, onOpenDrafts, onOpenSettings, providerReady, providerLabel,
}: TopBarProps) {
  const copy = getCopy(locale);
  const projectTypeLabel =
    copy.projectTypes.find((item) => item.id === spec.archetype)?.label ?? spec.archetype;

  return (
    <header className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8FBF6] text-[#0F766E] border border-[#7FE7D6]/70 px-3 py-1.5 text-[11px] font-bold">
          <HardDrive className="w-3.5 h-3.5" />
          <span>{copy.localBadge}</span>
        </span>

        <div className="inline-flex items-center gap-2 rounded-full bg-white border border-black/[0.05] px-3.5 py-1.5 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <span className="w-2 h-2 rounded-full bg-[#D2F159] ring-2 ring-[#18191C]/15" />
          <span className="text-xs sm:text-sm font-semibold text-[#141518] max-w-[140px] truncate">
            {spec.projectName || copy.topBar.untitled}
          </span>
          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#ECECEE] text-[#6E717A]">
            {projectTypeLabel}
          </span>
          {spec.repoSource && (
            <span className="hidden md:inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#EFEBFD] text-[#141518]">
              <GitBranch className="w-3 h-3" />
              {spec.repoSource.fullName}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Quick presets">
          {PRESET_TEMPLATES.map((preset) => {
            const isSelected = spec.projectName === preset.spec.projectName;
            const label = locale === 'id' ? preset.labelId || preset.label : preset.label;
            const desc = locale === 'id' ? preset.descriptionId || preset.description : preset.description;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                title={desc}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#18191C] text-white'
                    : preset.id === 'slop-demo'
                      ? 'bg-[#FFF1EB] text-[#9A3412] hover:bg-[#FF9F7A]/40'
                      : 'bg-white text-[#6E717A] hover:text-[#141518] border border-black/[0.05]'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <div className="inline-flex items-center rounded-full bg-white border border-black/[0.06] p-0.5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] shrink-0" role="group" aria-label="Language switch">
          {(['id', 'en'] as const).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onToggleLocale(lang)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold uppercase transition-colors ${
                locale === lang ? 'bg-[#18191C] text-[#D2F159]' : 'text-[#6E717A] hover:text-[#141518]'
              }`}
            >
              {lang}
            </button>
          ))}
        </div>

        <div className="relative flex-1 sm:w-48">
          <Search className="w-4 h-4 text-[#9A9DA6] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={copy.topBar.searchPlaceholder}
            aria-label={copy.topBar.searchPlaceholder}
            className="w-full rounded-full bg-white border border-black/[0.05] pl-8 pr-7 py-2 text-xs text-[#141518] placeholder:text-[#9A9DA6] shadow-[0_2px_10px_rgba(0,0,0,0.02)] focus:outline-none focus:border-[#18191C]"
          />
          {searchQuery && (
            <button type="button" onClick={() => onSearchChange('')} aria-label="Clear filter" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E717A] hover:text-[#141518]">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button type="button" onClick={onOpenDrafts} className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#18191C] hover:text-white text-[#141518] border border-black/[0.05] px-3 py-2 text-xs font-semibold shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-colors shrink-0">
          <BookmarkPlus className="w-3.5 h-3.5" />
          <span className="hidden md:inline">{copy.topBar.saveDraft}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label={copy.topBar.aiSettings}
          title={`${copy.topBar.aiSettings} (${providerLabel})`}
          className="relative w-9 h-9 rounded-full bg-[#EFEBFD] hover:bg-[#18191C] hover:text-white text-[#141518] border border-[#C5B9F6]/60 flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-colors shrink-0"
        >
          <Cpu className="w-4 h-4" />
          <span className={`absolute top-1 right-1 w-2.5 h-2.5 rounded-full ring-2 ring-white ${providerReady ? 'bg-[#D2F159]' : 'bg-[#9A9DA6]'}`} />
        </button>
      </div>
    </header>
  );
}
