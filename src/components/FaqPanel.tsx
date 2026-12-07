'use client';

import React, { useState } from 'react';
import { HelpCircle, ChevronDown, Wand2, FolderSync, Cpu } from 'lucide-react';
import { getFaqBundle, type FaqCategory } from '@/lib/i18nFaq';
import type { Locale } from '@/types/spec';

interface FaqPanelProps {
  locale: Locale;
  onStartPolisher: () => void;
  onOpenLocal: () => void;
  onOpenSettings: () => void;
}

export function FaqPanel({ locale, onStartPolisher, onOpenLocal, onOpenSettings }: FaqPanelProps) {
  const bundle = getFaqBundle(locale);
  const [category, setCategory] = useState<FaqCategory>('all');
  const [openId, setOpenId] = useState<string>(bundle.items[0]?.id ?? '');

  const visibleItems =
    category === 'all' ? bundle.items : bundle.items.filter((item) => item.category === category);

  return (
    <div className="space-y-5">
      <section className="bg-white rounded-[24px] border border-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-6">
        <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FEF9C3] text-[#854D0E] border border-[#FDE047]/80 px-3 py-1 text-xs font-bold mb-2.5">
              <HelpCircle className="w-3.5 h-3.5" />
              {locale === 'id' ? 'Panduan Pemula' : 'Beginner Guide'}
            </span>
            <h1 className="font-display text-2xl lg:text-3xl font-bold tracking-tight text-[#141518]">
              {bundle.title}
            </h1>
            <p className="text-xs sm:text-sm text-[#6E717A] mt-1 max-w-2xl">{bundle.subtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={onStartPolisher} className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1EB] hover:bg-[#FF9F7A]/40 text-[#9A3412] px-4 py-2 text-xs font-bold transition-colors">
              <Wand2 className="w-3.5 h-3.5" />
              {locale === 'id' ? 'Coba Sulap Ide' : 'Try Idea Polisher'}
            </button>
            <button type="button" onClick={onOpenLocal} className="inline-flex items-center gap-1.5 rounded-full bg-[#E8FBF6] hover:bg-[#7FE7D6]/50 text-[#0F766E] px-4 py-2 text-xs font-bold transition-colors">
              <FolderSync className="w-3.5 h-3.5" />
              {locale === 'id' ? 'Scan Folder Lokal' : 'Scan Local Folder'}
            </button>
            <button type="button" onClick={onOpenSettings} className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEBFD] hover:bg-[#C5B9F6]/50 text-[#18191C] px-4 py-2 text-xs font-bold transition-colors">
              <Cpu className="w-3.5 h-3.5" />
              Setup 9Router
            </button>
          </div>
        </div>

        <h2 className="text-xs font-bold uppercase tracking-wider text-[#6E717A] mb-3">{bundle.stepsTitle}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
          {bundle.quickSteps.map((step) => (
            <div key={step.step} className={`rounded-[20px] p-4 border border-black/[0.05] ${step.tone}`}>
              <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-[#18191C] text-[#D2F159] font-mono text-xs font-bold mb-3">
                {step.step}
              </span>
              <h3 className="font-display text-sm font-bold text-[#141518] mb-1">{step.title}</h3>
              <p className="text-xs text-[#141518]/75 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-[24px] border border-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-6">
        <div className="flex flex-wrap items-center gap-2 mb-4" role="tablist" aria-label="FAQ categories">
          {bundle.categories.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.id)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active ? 'bg-[#18191C] text-[#D2F159]' : 'bg-[#ECECEE] text-[#6E717A] hover:text-[#141518]'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="space-y-2.5">
          {visibleItems.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`rounded-[20px] border transition-colors ${
                  isOpen ? 'bg-[#FEF9C3]/35 border-[#FDE047]' : 'bg-[#ECECEE]/50 border-transparent hover:border-black/10'
                }`}
              >
                <button type="button" onClick={() => setOpenId(isOpen ? '' : item.id)} aria-expanded={isOpen} className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left">
                  <span className="font-display text-sm font-bold text-[#141518]">{item.question}</span>
                  <ChevronDown className={`w-4 h-4 text-[#6E717A] shrink-0 transition-transform ${isOpen ? 'rotate-180 text-[#141518]' : ''}`} />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 text-xs sm:text-sm text-[#141518]/80 leading-relaxed">{item.answer}</div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
