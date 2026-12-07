'use client';

import React from 'react';
import { Search, BookmarkPlus, KeyRound, GitBranch, X } from 'lucide-react';
import { PRESET_TEMPLATES } from '@/lib/presets';
import type { PresetTemplate, ProjectSpec } from '@/types/spec';

interface TopBarProps {
  spec: ProjectSpec;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onApplyPreset: (preset: PresetTemplate) => void;
  onOpenDrafts: () => void;
  onOpenSettings: () => void;
  hasApiKey: boolean;
}

export function TopBar({
  spec,
  searchQuery,
  onSearchChange,
  onApplyPreset,
  onOpenDrafts,
  onOpenSettings,
  hasApiKey,
}: TopBarProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-3 mb-5">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-white border border-black/[0.05] px-3.5 py-2 shadow-[0_2px_10px_rgba(0,0,0,0.02)]">
          <span className="w-2 h-2 rounded-full bg-[#D2F159] ring-2 ring-[#18191C]/15" />
          <span className="text-sm font-semibold text-[#141518] max-w-[160px] truncate">
            {spec.projectName || 'Untitled Project'}
          </span>
          <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#ECECEE] text-[#6E717A]">
            {spec.archetype}
          </span>
          {spec.repoSource && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded-full bg-[#EFEBFD] text-[#141518]">
              <GitBranch className="w-3 h-3" />
              {spec.repoSource.fullName}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Quick presets">
          {PRESET_TEMPLATES.map((preset) => {
            const isSelected = spec.projectName === preset.spec.projectName;
            return (
              <button
                key={preset.id}
                type="button"
                onClick={() => onApplyPreset(preset)}
                title={preset.description}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  isSelected
                    ? 'bg-[#18191C] text-white'
                    : preset.id === 'slop-demo'
                      ? 'bg-[#EFEBFD] text-[#141518] hover:bg-[#C5B9F6]/60'
                      : 'bg-white text-[#6E717A] hover:text-[#141518] border border-black/[0.05]'
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2 w-full sm:w-auto">
        <div className="relative flex-1 sm:w-52">
          <Search className="w-4 h-4 text-[#9A9DA6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Filter compiled output..."
            aria-label="Filter compiled output"
            className="w-full rounded-full bg-white border border-black/[0.05] pl-9 pr-8 py-2 text-xs text-[#141518] placeholder:text-[#9A9DA6] shadow-[0_2px_10px_rgba(0,0,0,0.02)] focus:outline-none focus:border-[#18191C]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E717A] hover:text-[#141518]"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenDrafts}
          className="inline-flex items-center gap-1.5 rounded-full bg-white hover:bg-[#18191C] hover:text-white text-[#141518] border border-black/[0.05] px-3.5 py-2 text-xs font-semibold shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-colors shrink-0"
        >
          <BookmarkPlus className="w-3.5 h-3.5" />
          <span className="hidden md:inline">Save Draft</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="BYOK API settings"
          title={hasApiKey ? 'BYOK AI Key Configured' : 'Configure BYOK AI Key'}
          className="relative w-9 h-9 rounded-full bg-white hover:bg-[#18191C] hover:text-white text-[#141518] border border-black/[0.05] flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.02)] transition-colors shrink-0"
        >
          <KeyRound className="w-4 h-4" />
          <span
            className={`absolute top-1.5 right-1.5 w-2 h-2 rounded-full ring-2 ring-white ${
              hasApiKey ? 'bg-[#D2F159]' : 'bg-[#9A9DA6]'
            }`}
          />
        </button>
      </div>
    </header>
  );
}
