'use client';

import React from 'react';
import {
  SlidersHorizontal,
  GitBranch,
  ShieldAlert,
  FileCode2,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import type { WorkspaceView } from '@/types/spec';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  onOpenDrafts: () => void;
  onOpenSettings: () => void;
  warningCount: number;
  draftCount: number;
  hasApiKey: boolean;
  providerLabel: string;
}

export function Sidebar({
  activeView,
  onSelectView,
  onOpenDrafts,
  onOpenSettings,
  warningCount,
  draftCount,
  hasApiKey,
  providerLabel,
}: SidebarProps) {
  const navItems: Array<{
    id: WorkspaceView | 'drafts';
    label: string;
    icon: React.ReactNode;
    badge?: number;
  }> = [
    { id: 'builder', label: 'Context Builder', icon: <SlidersHorizontal className="w-4 h-4" />, badge: 4 },
    { id: 'auditor', label: 'Repo Auditor', icon: <GitBranch className="w-4 h-4" /> },
    { id: 'linter', label: 'Slop Linter', icon: <ShieldAlert className="w-4 h-4" />, badge: warningCount },
    { id: 'kit', label: 'Compiled Kit', icon: <FileCode2 className="w-4 h-4" />, badge: 5 },
    { id: 'drafts', label: 'Saved Drafts', icon: <Bookmark className="w-4 h-4" />, badge: draftCount },
  ];

  return (
    <aside className="w-full lg:w-[248px] shrink-0 flex flex-col justify-between px-2.5 py-3 lg:py-4 text-white">
      <div>
        <div className="px-2.5 mb-6 flex items-center justify-between">
          <BrandLogo variant="dark" showWordmark size={32} />
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#25272C] text-[#9CA0AB]">
            v1.0
          </span>
        </div>

        <nav aria-label="Workspace navigation" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-1 gap-1.5">
          {navItems.map((item) => {
            const isActive = item.id !== 'drafts' && activeView === item.id;
            const handleClick = () => {
              if (item.id === 'drafts') onOpenDrafts();
              else onSelectView(item.id);
            };
            return (
              <button
                key={item.id}
                type="button"
                onClick={handleClick}
                className={`w-full flex items-center justify-between rounded-full px-4 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-white text-[#18191C] font-semibold'
                    : 'text-[#9CA0AB] hover:text-white hover:bg-white/5 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  {item.icon}
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                      isActive
                        ? 'bg-[#D2F159] text-[#18191C]'
                        : 'bg-[#25272C] text-[#9CA0AB]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="bg-[#D2F159] text-[#18191C] rounded-[24px] p-5 mt-6 lg:mt-auto">
        <div className="flex items-center justify-between mb-3">
          <svg
            width="44"
            height="28"
            viewBox="0 0 44 28"
            fill="none"
            aria-hidden="true"
          >
            <line x1="2" y1="5" x2="42" y2="5" stroke="#18191C" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="8" y1="14" x2="36" y2="14" stroke="#18191C" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="15" y1="23" x2="29" y2="23" stroke="#18191C" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="38" cy="14" r="2.2" fill="#18191C" />
          </svg>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#18191C]/10">
            <Sparkles className="w-3 h-3" />
            {hasApiKey ? providerLabel : 'Optional'}
          </span>
        </div>

        <h2 className="font-display text-base font-bold leading-tight">
          {hasApiKey ? 'AI Engine Ready' : 'BYOK AI Engine'}
        </h2>
        <p className="text-xs text-[#18191C]/75 mt-1 mb-4 leading-relaxed">
          {hasApiKey
            ? 'Direct key stored locally. Enhance AGENTS.md with one click.'
            : 'Bring a Gemini or OpenRouter key for deep context polishing.'}
        </p>

        <button
          type="button"
          onClick={onOpenSettings}
          className="bg-[#18191C] hover:bg-[#25272C] text-white rounded-full py-2.5 w-full text-sm font-semibold transition-colors"
        >
          {hasApiKey ? 'Manage API Key' : 'Configure Key'}
        </button>
      </div>
    </aside>
  );
}
