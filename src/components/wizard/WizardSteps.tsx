'use client';

import React from 'react';
import { STACK_OPTIONS } from '@/lib/presets';
import { ArchitectureStepPanel, GuardrailsStepPanel } from '@/components/wizard/WizardStepPanels';
import { DomainStepPanel } from '@/components/wizard/DomainStepPanel';
import type { AppArchetype, ProjectSpec } from '@/types/spec';

interface WizardStepsProps {
  step: 1 | 2 | 3 | 4;
  spec: ProjectSpec;
  onChange: (next: ProjectSpec) => void;
}

const ARCHETYPES: AppArchetype[] = ['Web SaaS', 'CLI / DevTool', 'API / Backend', 'Mobile App'];

export function WizardSteps({ step, spec, onChange }: WizardStepsProps) {
  const toggleItem = <T extends string>(list: T[], value: T): T[] =>
    list.includes(value) ? list.filter((i) => i !== value) : [...list, value];

  if (step === 2) {
    return <ArchitectureStepPanel spec={spec} onChange={onChange} toggleItem={toggleItem} />;
  }
  if (step === 3) {
    return <GuardrailsStepPanel spec={spec} onChange={onChange} toggleItem={toggleItem} />;
  }
  if (step === 4) {
    return <DomainStepPanel spec={spec} onChange={onChange} />;
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label htmlFor="spec-name" className="block text-xs font-semibold text-[#6E717A] mb-1.5">
            Project Name
          </label>
          <input
            id="spec-name"
            type="text"
            value={spec.projectName}
            onChange={(e) => onChange({ ...spec, projectName: e.target.value })}
            placeholder="e.g. LedgerFlow"
            className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-3.5 py-2.5 text-sm font-medium text-[#141518] focus:outline-none focus:border-[#18191C]"
          />
        </div>
        <div>
          <span className="block text-xs font-semibold text-[#6E717A] mb-1.5">App Archetype</span>
          <div className="grid grid-cols-2 gap-1.5">
            {ARCHETYPES.map((arch) => (
              <button
                key={arch}
                type="button"
                onClick={() => onChange({ ...spec, archetype: arch })}
                className={`rounded-full px-2.5 py-2 text-xs font-semibold transition-colors ${
                  spec.archetype === arch
                    ? 'bg-[#18191C] text-white'
                    : 'bg-[#ECECEE] text-[#6E717A] hover:text-[#141518]'
                }`}
              >
                {arch}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div>
        <label htmlFor="spec-problem" className="block text-xs font-semibold text-[#6E717A] mb-1.5">
          One-Line Core Problem & Measurable Constraint
        </label>
        <textarea
          id="spec-problem"
          rows={3}
          value={spec.coreProblem}
          onChange={(e) => onChange({ ...spec, coreProblem: e.target.value })}
          placeholder="State target user, deterministic input/output contract, and latency or safety boundary..."
          className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-3.5 py-2.5 text-sm text-[#141518] focus:outline-none focus:border-[#18191C] resize-none"
        />
      </div>

      <div>
        <span className="block text-xs font-semibold text-[#6E717A] mb-2">
          Pinned Tech Stack ({spec.techStack.length} selected)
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
