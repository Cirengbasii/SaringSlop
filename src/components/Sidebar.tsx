'use client';

import React from 'react';
import {
  SlidersHorizontal,
  Wand2,
  FolderSync,
  GitBranch,
  ShieldAlert,
  FileCode2,
  HelpCircle,
  Bookmark,
  Sparkles,
} from 'lucide-react';
import { BrandLogo } from '@/components/BrandLogo';
import { getCopy } from '@/lib/i18n';
import type { Locale, WorkspaceView } from '@/types/spec';

interface SidebarProps {
  locale: Locale;
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  onOpenDrafts: () => void;
  onOpenSettings: () => void;
  warningCount: number;
  draftCount: number;
  providerReady: boolean;
  providerLabel: string;
}

interface NavItem {
  id: WorkspaceView | 'drafts';
  label: string;
  icon: React.ReactNode;
  dotColor: string;
  badge?: number;
}

export function Sidebar({
  locale,
  activeView,
  onSelectView,
  onOpenDrafts,
  onOpenSettings,
  warningCount,
  draftCount,
  providerReady,
  providerLabel,
}: SidebarProps) {
  const copy = getCopy(locale);

  const navItems: NavItem[] = [
    { id: 'builder', label: copy.nav.builder, icon: <SlidersHorizontal className="w-4 h-4" />, dotColor: 'bg-[#D2F159]', badge: 4 },
    { id: 'polisher', label: copy.nav.polisher, icon: <Wand2 className="w-4 h-4" />, dotColor: 'bg-[#FF9F7A]' },
    { id: 'local', label: copy.nav.local, icon: <FolderSync className="w-4 h-4" />, dotColor: 'bg-[#7FE7D6]' },
    { id: 'auditor', label: copy.nav.auditor, icon: <GitBranch className="w-4 h-4" />, dotColor: 'bg-[#C5B9F6]' },
    { id: 'linter', label: copy.nav.linter, icon: <ShieldAlert className="w-4 h-4" />, dotColor: 'bg-[#FF9F7A]', badge: warningCount },
    { id: 'kit', label: copy.nav.kit, icon: <FileCode2 className="w-4 h-4" />, dotColor: 'bg-[#D2F159]', badge: 8 },
    { id: 'faq', label: copy.nav.faq, icon: <HelpCircle className="w-4 h-4" />, dotColor: 'bg-[#FDE047]' },
    { id: 'drafts', label: copy.nav.drafts, icon: <Bookmark className="w-4 h-4" />, dotColor: 'bg-[#C5B9F6]', badge: draftCount },
  ];

  return (
    <aside className="w-full lg:w-[252px] shrink-0 flex flex-col justify-between px-2.5 py-3 lg:py-4 text-white">
      <div>
        <div className="px-2.5 mb-5 flex items-center justify-between">
          <BrandLogo variant="dark" showWordmark size={32} />
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#25272C] text-[#D2F159]">
            v2.0
          </span>
        </div>

        <nav aria-label="Workspace navigation" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-1 gap-1.5">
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
                className={`w-full flex items-center justify-between rounded-full px-3.5 py-2.5 text-sm transition-colors ${
                  isActive
                    ? 'bg-white text-[#18191C] font-semibold'
                    : 'text-[#9CA0AB] hover:text-white hover:bg-white/5 font-medium'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <span className={`w-2 h-2 rounded-full shrink-0 ${item.dotColor}`} />
                  <span className="shrink-0">{item.icon}</span>
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.badge === 'number' && (
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold tabular-nums shrink-0 ${
                      isActive
                        ? 'bg-[#D2F159] text-[#18191C]'
                        : item.id === 'linter' && warningCount > 0
                          ? 'bg-[#FF9F7A]/20 text-[#FF9F7A]'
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

      <div className="bg-[#D2F159] text-[#18191C] rounded-[24px] p-5 mt-5 lg:mt-6">
        <div className="flex items-center justify-between mb-3">
          <svg width="42" height="26" viewBox="0 0 44 28" fill="none" aria-hidden="true">
            <line x1="2" y1="5" x2="42" y2="5" stroke="#18191C" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="8" y1="14" x2="36" y2="14" stroke="#18191C" strokeWidth="2.5" strokeLinecap="round" />
            <line x1="15" y1="23" x2="29" y2="23" stroke="#18191C" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="38" cy="14" r="2.2" fill="#18191C" />
          </svg>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#18191C]/10">
            <Sparkles className="w-3 h-3" />
            {providerReady ? providerLabel : locale === 'id' ? 'Opsional' : 'Optional'}
          </span>
        </div>

        <h2 className="font-display text-base font-bold leading-tight">
          {providerReady ? copy.sidebarCard.readyTitle : copy.sidebarCard.idleTitle}
        </h2>
        <p className="text-xs text-[#18191C]/75 mt-1 mb-4 leading-relaxed">
          {providerReady ? copy.sidebarCard.readyDesc : copy.sidebarCard.idleDesc}
        </p>

        <button
          type="button"
          onClick={onOpenSettings}
          className="bg-[#18191C] hover:bg-[#25272C] text-white rounded-full py-2.5 w-full text-sm font-semibold transition-colors"
        >
          {providerReady ? copy.sidebarCard.readyBtn : copy.sidebarCard.idleBtn}
        </button>
      </div>
    </aside>
  );
}
