'use client';

import React from 'react';
import { Check } from 'lucide-react';
import { getCopy } from '@/lib/i18n';
import { ARCH_RULE_OPTIONS, GUARDRAIL_OPTIONS } from '@/lib/presets';
import type { AestheticPreset, Locale, ProjectSpec } from '@/types/spec';

interface StepPanelProps {
  locale: Locale;
  spec: ProjectSpec;
  onChange: (next: ProjectSpec) => void;
  toggleItem: <T extends string>(list: T[], value: T) => T[];
}

const AESTHETICS: Array<{ id: AestheticPreset; cueEn: string; cueId: string }> = [
  { id: 'Minimalist Dark', cueEn: 'Matte surfaces, 1px borders, high contrast', cueId: 'Gelap matte, border tipis 1px, kontras tinggi' },
  { id: 'Linear-like Precision', cueEn: 'Compact 8px grid, crisp typography, muted ink', cueId: 'Grid rapi 8px, tipografi tajam, bersih & fokus' },
  { id: 'Brutalist Utility', cueEn: 'Zero ornament, dense monospace data clarity', cueId: 'Tanpa hiasan, padat & jelas untuk data/terminal' },
  { id: 'Clean Docs', cueEn: 'Editorial hierarchy, generous reading measure', cueId: 'Nyaman dibaca, hierarki dokumentasi modern' },
];

export function ArchitectureStepPanel({ locale, spec, onChange, toggleItem }: StepPanelProps) {
  const copy = getCopy(locale);
  const isId = locale === 'id';

  return (
    <div className="space-y-4">
      <div>
        <span className="block text-xs font-semibold text-[#6E717A] mb-2">
          {copy.wizard.visualStyle}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {AESTHETICS.map((item) => {
            const active = spec.aesthetic === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChange({ ...spec, aesthetic: item.id })}
                className={`text-left rounded-2xl p-3 border transition-colors ${
                  active
                    ? 'bg-[#18191C] text-white border-[#18191C]'
                    : 'bg-[#ECECEE]/60 text-[#141518] border-transparent hover:border-black/15'
                }`}
              >
                <div className="text-xs font-bold">{item.id}</div>
                <div className={`text-[11px] mt-0.5 ${active ? 'text-[#9CA0AB]' : 'text-[#6E717A]'}`}>
                  {isId ? item.cueId : item.cueEn}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#6E717A] mb-2">
          {copy.wizard.codeRules}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {ARCH_RULE_OPTIONS.map((rule) => {
            const active = spec.architectureRules.includes(rule.id);
            return (
              <button
                key={rule.id}
                type="button"
                onClick={() =>
                  onChange({ ...spec, architectureRules: toggleItem(spec.architectureRules, rule.id) })
                }
                className={`flex items-start gap-2.5 text-left rounded-2xl p-3 border transition-colors ${
                  active ? 'bg-[#EFEBFD] border-[#C5B9F6]' : 'bg-[#ECECEE]/50 border-transparent hover:border-black/10'
                }`}
              >
                <span
                  className={`mt-0.5 w-4 h-4 rounded-full flex items-center justify-center shrink-0 ${
                    active ? 'bg-[#18191C] text-[#D2F159]' : 'bg-white border border-black/15'
                  }`}
                >
                  {active && <Check className="w-2.5 h-2.5" />}
                </span>
                <span className="min-w-0">
                  <span className="block text-xs font-bold text-[#141518]">
                    {isId ? rule.labelId : rule.label}
                  </span>
                  <span className="block text-[11px] text-[#6E717A] leading-snug mt-0.5">
                    {isId ? rule.detailId : rule.detail}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function GuardrailsStepPanel({ locale, spec, onChange, toggleItem }: StepPanelProps) {
  const copy = getCopy(locale);
  const isId = locale === 'id';

  return (
    <div className="space-y-2">
      <span className="block text-xs font-semibold text-[#6E717A] mb-2">
        {copy.wizard.safetyRules} ({spec.guardrails.length}/{GUARDRAIL_OPTIONS.length}{' '}
        {copy.wizard.activeCount})
      </span>
      {GUARDRAIL_OPTIONS.map((rule) => {
        const active = spec.guardrails.includes(rule.id);
        return (
          <button
            key={rule.id}
            type="button"
            onClick={() => onChange({ ...spec, guardrails: toggleItem(spec.guardrails, rule.id) })}
            className="w-full flex items-center justify-between gap-3 rounded-2xl bg-[#ECECEE]/60 hover:bg-[#ECECEE] px-3.5 py-3 text-left transition-colors"
          >
            <div className="min-w-0">
              <div className="text-xs font-bold text-[#141518]">
                {isId ? rule.labelId : rule.label}
              </div>
              <div className="text-[11px] text-[#6E717A]">
                {isId ? rule.detailId : rule.detail}
              </div>
            </div>
            <span
              className={`w-10 h-6 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                active ? 'bg-[#18191C] justify-end' : 'bg-black/15 justify-start'
              }`}
            >
              <span className={`w-5 h-5 rounded-full ${active ? 'bg-[#D2F159]' : 'bg-white'}`} />
            </span>
          </button>
        );
      })}
    </div>
  );
}
