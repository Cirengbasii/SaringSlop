'use client';

import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { WizardSteps } from '@/components/wizard/WizardSteps';
import type { LintReport, ProjectSpec } from '@/types/spec';

interface WizardFormProps {
  step: 1 | 2 | 3 | 4;
  onStepChange: (step: 1 | 2 | 3 | 4) => void;
  spec: ProjectSpec;
  onChange: (next: ProjectSpec) => void;
  lintReport: LintReport;
}

const STEP_LABELS: Array<{ num: 1 | 2 | 3 | 4; label: string }> = [
  { num: 1, label: 'Identity' },
  { num: 2, label: 'Architecture' },
  { num: 3, label: 'Guardrails' },
  { num: 4, label: 'Domain' },
];

export function WizardForm({
  step,
  onStepChange,
  spec,
  onChange,
  lintReport,
}: WizardFormProps) {
  const metrics = [
    { label: 'Specificity', value: lintReport.specificityScore, color: 'bg-[#C5B9F6]' },
    { label: 'Guardrails', value: lintReport.guardrailScore, color: 'bg-[#18191C]' },
    { label: 'UI Precision', value: lintReport.uiPrecisionScore, color: 'bg-[#D2F159]' },
  ];

  return (
    <section className="bg-white rounded-[24px] border border-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-5 lg:p-6 flex flex-col justify-between">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#141518]">
              Context Compiler Wizard
            </h2>
            <p className="text-xs text-[#6E717A]">
              Step {step} of 4 — Deterministic spec synthesis
            </p>
          </div>
          <div className="flex items-center gap-1 bg-[#ECECEE] p-1 rounded-full">
            {STEP_LABELS.map((item) => {
              const active = step === item.num;
              return (
                <button
                  key={item.num}
                  type="button"
                  onClick={() => onStepChange(item.num)}
                  className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                    active ? 'bg-[#18191C] text-white' : 'text-[#6E717A] hover:text-[#141518]'
                  }`}
                >
                  <span
                    className={`w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                      active ? 'bg-[#D2F159] text-[#18191C]' : 'bg-white text-[#6E717A]'
                    }`}
                  >
                    {item.num}
                  </span>
                  <span className="hidden sm:inline">{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <WizardSteps step={step} spec={spec} onChange={onChange} />

        <div className="flex items-center justify-between pt-5 mt-5 border-t border-black/[0.05]">
          <button
            type="button"
            disabled={step === 1}
            onClick={() => onStepChange((step - 1) as 1 | 2 | 3 | 4)}
            className="inline-flex items-center gap-1 rounded-full bg-[#ECECEE] hover:bg-black/10 disabled:opacity-40 text-[#141518] px-4 py-2 text-xs font-semibold transition-colors"
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            Previous
          </button>
          <button
            type="button"
            disabled={step === 4}
            onClick={() => onStepChange((step + 1) as 1 | 2 | 3 | 4)}
            className="inline-flex items-center gap-1 rounded-full bg-[#18191C] hover:bg-[#25272C] disabled:opacity-40 text-white px-4 py-2 text-xs font-semibold transition-colors"
          >
            Next Step
            <ChevronRight className="w-3.5 h-3.5 text-[#D2F159]" />
          </button>
        </div>
      </div>

      <div className="mt-6 pt-5 border-t border-black/[0.05]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-semibold text-[#141518]">Spec Signal Breakdown</span>
          <span className="text-xs font-mono font-semibold text-[#6E717A] tabular-nums">
            {lintReport.overallScore}/100 Ready
          </span>
        </div>
        <div className="space-y-2.5">
          {metrics.map((metric) => (
            <div key={metric.label} className="grid grid-cols-[96px_1fr_40px] items-center gap-3">
              <span className="text-xs font-medium text-[#6E717A]">{metric.label}</span>
              <div className="h-3 rounded-full bg-[#ECECEE] overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${metric.color}`}
                  style={{ width: `${metric.value}%` }}
                />
              </div>
              <span className="text-xs font-bold text-[#141518] text-right tabular-nums">
                {metric.value}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
