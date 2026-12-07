'use client';

import React from 'react';
import { getCopy } from '@/lib/i18n';
import { STACK_OPTIONS } from '@/lib/presets';
import { ArchitectureStepPanel, GuardrailsStepPanel } from '@/components/wizard/WizardStepPanels';
import { DomainStepPanel } from '@/components/wizard/DomainStepPanel';
import type { Locale, ProjectSpec } from '@/types/spec';

interface WizardStepsProps {
  locale: Locale;
  step: 1 | 2 | 3 | 4;
  spec: ProjectSpec;
  onChange: (next: ProjectSpec) => void;
}

export function WizardSteps({ locale, step, spec, onChange }: WizardStepsProps) {
  const copy = getCopy(locale);

  const toggleItem = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  if (step === 2) {
    return (
      <ArchitectureStepPanel
        locale={locale}
        spec={spec}
        onChange={onChange}
        toggleItem={toggleItem}
      />
    );
  }
  if (step === 3) {
    return (
      <GuardrailsStepPanel
        locale={locale}
        spec={spec}
        onChange={onChange}
        toggleItem={toggleItem}
      />
    );
  }
  if (step === 4) {
    return <DomainStepPanel locale={locale} spec={spec} onChange={onChange} />;
  }

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="spec-name" className="block text-xs font-semibold text-[#6E717A] mb-1.5">
          {copy.wizard.projectName}
        </label>
        <input
          id="spec-name"
          type="text"
          value={spec.projectName}
          onChange={(e) => onChange({ ...spec, projectName: e.target.value })}
          placeholder={locale === 'id' ? 'Contoh: KasirKopi' : 'e.g. LedgerFlow'}
          className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-3.5 py-2.5 text-sm font-medium text-[#141518] focus:outline-none focus:border-[#18191C]"
        />
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#6E717A] mb-1.5">
          {copy.wizard.projectType}
        </span>
        <div className="grid grid-cols-2 gap-1.5">
          {copy.projectTypes.map((item) => {
            const active = spec.archetype === item.id;
            return (
              <button
                key={item.id}
                type="button"
                title={item.hint}
                onClick={() => onChange({ ...spec, archetype: item.id })}
                className={`text-left rounded-2xl px-3 py-2 border transition-colors ${
                  active
                    ? 'bg-[#18191C] text-white border-[#18191C]'
                    : 'bg-[#ECECEE]/70 text-[#141518] border-transparent hover:border-black/15'
                }`}
              >
                <span className="block text-xs font-bold leading-tight">{item.label}</span>
                <span
                  className={`block text-[10px] leading-snug mt-0.5 truncate ${
                    active ? 'text-[#D2F159]' : 'text-[#6E717A]'
                  }`}
                >
                  {item.hint}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div>
        <label htmlFor="spec-problem" className="block text-xs font-semibold text-[#6E717A] mb-1.5">
          {copy.wizard.problemLabel}
        </label>
        <textarea
          id="spec-problem"
          rows={3}
          value={spec.coreProblem}
          onChange={(e) => onChange({ ...spec, coreProblem: e.target.value })}
          placeholder={copy.wizard.problemPlaceholder}
          className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-3.5 py-2.5 text-sm text-[#141518] focus:outline-none focus:border-[#18191C] resize-none"
        />
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#6E717A] mb-2">
          {copy.wizard.techStack} ({spec.techStack.length} {copy.wizard.selectedCount})
        </span>
        <div className="flex flex-wrap gap-1.5">
          {STACK_OPTIONS.map((tech) => {
            const active = spec.techStack.includes(tech);
            return (
              <button
                key={tech}
                type="button"
                onClick={() => onChange({ ...spec, techStack: toggleItem(spec.techStack, tech) })}
                className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'bg-[#D2F159] text-[#18191C]'
                    : 'bg-[#ECECEE] text-[#6E717A] hover:text-[#141518]'
                }`}
              >
                {tech}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
