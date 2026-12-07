'use client';

import React from 'react';
import { Sparkles, AlertTriangle, CheckCircle2, Wrench, Gauge, Cpu, ShieldAlert } from 'lucide-react';
import { getCopy } from '@/lib/i18n';
import type { LintReport, LintWarning, Locale, TokenEstimate } from '@/types/spec';

interface QualityPanelProps {
  locale: Locale;
  lintReport: LintReport;
  agentsTokens: TokenEstimate;
  totalKitTokens: number;
  onFixWarning: (warning: LintWarning) => void;
  expanded?: boolean;
}

export function QualityPanel({
  locale, lintReport, agentsTokens, totalKitTokens, onFixWarning, expanded = false,
}: QualityPanelProps) {
  const copy = getCopy(locale);
  const numLocale = locale === 'id' ? 'id-ID' : 'en-US';
  const badge =
    lintReport.overallScore >= 85
      ? { label: copy.quality.optimal, cls: 'bg-[#D2F159] text-[#18191C]' }
      : lintReport.overallScore >= 65
        ? { label: copy.quality.needsPolish, cls: 'bg-[#FEF9C3] text-[#854D0E]' }
        : { label: copy.quality.slopRisk, cls: 'bg-[#FFF1EB] text-[#9A3412]' };

  const visibleWarnings = expanded ? lintReport.warnings : lintReport.warnings.slice(0, 3);
  const dotFillCount = Math.min(10, Math.max(1, Math.round(lintReport.overallScore / 10)));
  const cardCls = 'bg-white rounded-[24px] border border-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-5 flex flex-col justify-between';

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
      <article className={cardCls}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#6E717A]">
            <span className="w-6 h-6 rounded-full bg-[#D2F159]/45 text-[#18191C] flex items-center justify-center"><Gauge className="w-3.5 h-3.5" /></span>
            {copy.quality.readiness}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${badge.cls}`}>{badge.label}</span>
        </div>
        <div className="flex items-end justify-between mt-3">
          <div className="flex items-baseline gap-1">
            <span className="font-display text-4xl font-bold tracking-tight text-[#141518] tabular-nums">{lintReport.overallScore}</span>
            <span className="text-sm font-semibold text-[#9A9DA6]">/100</span>
          </div>
          <div className="flex items-center -space-x-1.5" aria-label="Score pillars">
            <span title={`${copy.wizard.specificity} ${lintReport.specificityScore}%`} className="w-7 h-7 rounded-full bg-[#C5B9F6] border-2 border-white text-[10px] font-bold text-[#18191C] flex items-center justify-center tabular-nums">{lintReport.specificityScore}</span>
            <span title={`${copy.wizard.guardrails} ${lintReport.guardrailScore}%`} className="w-7 h-7 rounded-full bg-[#7FE7D6] border-2 border-white text-[10px] font-bold text-[#18191C] flex items-center justify-center tabular-nums">{lintReport.guardrailScore}</span>
            <span title={`${copy.wizard.uiPrecision} ${lintReport.uiPrecisionScore}%`} className="w-7 h-7 rounded-full bg-[#D2F159] border-2 border-white text-[10px] font-bold text-[#18191C] flex items-center justify-center tabular-nums">{lintReport.uiPrecisionScore}</span>
          </div>
        </div>
      </article>

      <article className={cardCls}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#6E717A]">
            <span className="w-6 h-6 rounded-full bg-[#E8FBF6] text-[#0F766E] flex items-center justify-center"><Cpu className="w-3.5 h-3.5" /></span>
            {copy.quality.tokenTitle}
          </span>
          {agentsTokens.status === 'bloated' ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF1EB] text-[#9A3412] px-2.5 py-0.5 text-[11px] font-bold"><AlertTriangle className="w-3 h-3" /> {copy.quality.bloatRisk}</span>
          ) : (
            <span className="rounded-full bg-[#E8FBF6] text-[#0F766E] px-2.5 py-0.5 text-[11px] font-semibold">AGENTS.md</span>
          )}
        </div>
        <div className="mt-3">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display text-4xl font-bold tracking-tight text-[#141518] tabular-nums">~{agentsTokens.tokens.toLocaleString(numLocale)}</span>
            <span className="text-sm font-semibold text-[#9A9DA6]">tok</span>
          </div>
          <p className="text-xs text-[#6E717A] mt-1 tabular-nums">{copy.quality.fullKitLabel}: ~{totalKitTokens.toLocaleString(numLocale)} tok</p>
        </div>
      </article>

      <article className={cardCls}>
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#6E717A]">
            <span className="w-6 h-6 rounded-full bg-[#FFF1EB] text-[#9A3412] flex items-center justify-center"><ShieldAlert className="w-3.5 h-3.5" /></span>
            {copy.quality.linterTitle}
          </span>
          <div className="flex items-center gap-1" aria-hidden="true">
            {Array.from({ length: 10 }).map((_, idx) => (
              <span key={idx} className={`w-1.5 h-3.5 rounded-full ${idx < dotFillCount ? (lintReport.warnings.length === 0 ? 'bg-[#D2F159]' : 'bg-[#FF9F7A]') : 'bg-[#ECECEE]'}`} />
            ))}
          </div>
        </div>
        <div className="mt-2.5">
          <div className="flex items-baseline gap-1.5 mb-2">
            <span className="font-display text-3xl font-bold tracking-tight text-[#141518] tabular-nums">{lintReport.warnings.length}</span>
            <span className="text-xs font-semibold text-[#9A9DA6]">{lintReport.warnings.length === 1 ? copy.quality.flagSingle : copy.quality.flagPlural}</span>
          </div>
          {lintReport.warnings.length === 0 ? (
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#141518] bg-[#D2F159]/40 rounded-full px-3 py-1">
              <CheckCircle2 className="w-3.5 h-3.5" /> {copy.quality.allClean}
            </div>
          ) : (
            <ul className="space-y-1.5 max-h-36 overflow-y-auto scroll-light pr-1">
              {visibleWarnings.map((warning) => (
                <li key={warning.id} className="flex items-center justify-between gap-2 rounded-xl bg-[#FFF1EB]/70 px-2.5 py-1.5 text-[11px]">
                  <div className="min-w-0">
                    <span className="font-bold text-[#141518] truncate block">{warning.term}</span>
                    <span className="text-[#6E717A] truncate block">{warning.message}</span>
                  </div>
                  <button type="button" onClick={() => onFixWarning(warning)} className="inline-flex items-center gap-1 rounded-full bg-[#18191C] hover:bg-[#D2F159] hover:text-[#18191C] text-white px-2.5 py-1 text-[10px] font-bold shrink-0 transition-colors">
                    <Wrench className="w-2.5 h-2.5" /> {copy.quality.fixBtn}
                  </button>
                </li>
              ))}
            </ul>
          )}
          {!expanded && lintReport.warnings.length > 3 && (
            <p className="mt-1.5 text-[11px] font-medium text-[#6E717A] flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> +{lintReport.warnings.length - 3} {copy.quality.moreFlags}
            </p>
          )}
        </div>
      </article>
    </div>
  );
}
