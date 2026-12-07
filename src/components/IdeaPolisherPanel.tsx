'use client';

import React, { useState } from 'react';
import { Wand2, Sparkles, CheckCircle2, ArrowRight, FileCode2 } from 'lucide-react';
import { polishRawIdea, SAMPLE_IDEAS, type IdeaPolishOutcome } from '@/lib/ideaPolisher';
import type { Locale, ProjectSpec } from '@/types/spec';

interface IdeaPolisherPanelProps {
  locale: Locale;
  currentSpec: ProjectSpec;
  onApplySpec: (next: ProjectSpec) => void;
  onOpenBuilder: () => void;
  onOpenKit: () => void;
}

export function IdeaPolisherPanel({
  locale, currentSpec, onApplySpec, onOpenBuilder, onOpenKit,
}: IdeaPolisherPanelProps) {
  const isId = locale === 'id';
  const [rawIdea, setRawIdea] = useState('');
  const [outcome, setOutcome] = useState<IdeaPolishOutcome | null>(null);
  const samples = SAMPLE_IDEAS[locale];

  const handlePolish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawIdea.trim()) return;
    const result = polishRawIdea(rawIdea, currentSpec, locale);
    setOutcome(result);
    onApplySpec(result.spec);
  };

  return (
    <section className="bg-white rounded-[24px] border border-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-5 lg:p-6 space-y-4">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF1EB] text-[#9A3412] border border-[#FF9F7A]/60 px-3 py-1 text-[11px] font-bold mb-2">
          <Wand2 className="w-3.5 h-3.5" />
          {isId ? 'Sulap Ide Mentah • 100% Offline' : 'Idea Polisher • 100% Offline'}
        </span>
        <h2 className="font-display text-lg font-bold text-[#141518]">
          {isId ? 'Tulis Ide Pakai Bahasa Sehari-Hari' : 'Describe Your Idea in Plain Language'}
        </h2>
        <p className="text-xs text-[#6E717A] mt-0.5">
          {isId
            ? 'Bingung istilah teknis? Tulis idemu santai—SaringSlop otomatis memilihkan jenis proyek, stack, data utama, dan membuang kata rancu.'
            : 'Unsure about technical jargon? Type your rough idea—SaringSlop detects project type, starter stack, core data models, and removes vague buzzwords.'}
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[11px] font-semibold text-[#6E717A] mr-1">
          {isId ? 'Coba contoh ide:' : 'Try sample idea:'}
        </span>
        {samples.map((sample) => (
          <button key={sample.title} type="button" onClick={() => setRawIdea(sample.text)} className="rounded-full bg-[#FFF1EB] hover:bg-[#FF9F7A]/40 text-[#9A3412] px-3 py-1 text-xs font-semibold transition-colors">
            {sample.title}
          </button>
        ))}
      </div>

      <form onSubmit={handlePolish} className="space-y-3">
        <textarea
          rows={4}
          value={rawIdea}
          onChange={(e) => setRawIdea(e.target.value)}
          placeholder={isId ? 'Contoh: Mau bikin web kasir kedai kopi pakai Next.js buat catat pesanan, stok biji kopi, dan laporan harian yang rapi...' : 'Example: Build a coffee shop POS web app with Next.js to track orders, bean stock, and daily reports...'}
          className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-4 py-3 text-sm text-[#141518] focus:outline-none focus:border-[#18191C] resize-none"
        />
        <button type="submit" disabled={!rawIdea.trim()} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#18191C] hover:bg-[#25272C] disabled:opacity-45 text-white py-2.5 text-sm font-bold transition-colors">
          <Sparkles className="w-4 h-4 text-[#D2F159]" />
          {isId ? 'Sulap Jadi Aturan Proyek' : 'Polish Into Spec'}
        </button>
      </form>

      {outcome && (
        <div className="rounded-[20px] bg-[#ECECEE]/65 border border-black/[0.06] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#141518]">
              <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />
              {isId ? 'Berhasil Diterapkan!' : 'Applied to Workspace!'}
            </span>
            <span className="rounded-full bg-[#D2F159] text-[#18191C] px-2.5 py-0.5 text-[11px] font-bold">
              {outcome.spec.projectName}
            </span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {outcome.detectedTags.map((tag) => (
              <span key={tag} className="rounded-full bg-white border border-black/[0.06] px-2.5 py-0.5 text-[11px] font-semibold text-[#141518]">{tag}</span>
            ))}
          </div>

          <div className="rounded-2xl bg-white p-3 space-y-1.5 text-xs">
            <div className="font-semibold text-[#6E717A] text-[11px]">
              {isId ? 'Hasil Perbaikan Prompt:' : 'Polished Specification:'}
            </div>
            <p className="text-[#141518] leading-relaxed">{outcome.spec.coreProblem}</p>
            <div className="flex flex-wrap gap-1 pt-1">
              {outcome.spec.entities.map((entity) => (
                <span key={entity} className="rounded-full bg-[#18191C] text-[#D2F159] px-2 py-0.5 text-[10px] font-mono font-semibold">{entity}</span>
              ))}
            </div>
          </div>

          <ul className="space-y-1 text-[11px] text-[#6E717A]">
            {outcome.notes.map((note) => (
              <li key={note} className="flex items-start gap-1.5"><span className="text-[#9A3412] font-bold">•</span><span>{note}</span></li>
            ))}
          </ul>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <button type="button" onClick={onOpenBuilder} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-white hover:bg-[#18191C] hover:text-white text-[#141518] border border-black/[0.06] py-2 px-3 text-xs font-bold transition-colors">
              {isId ? 'Edit di Builder' : 'Edit in Builder'} <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button type="button" onClick={onOpenKit} className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D2F159] hover:bg-[#C6E846] text-[#18191C] py-2 px-3 text-xs font-bold transition-colors">
              <FileCode2 className="w-3.5 h-3.5" /> {isId ? 'Lihat 8 File' : 'View 8 Files'}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
