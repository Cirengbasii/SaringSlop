'use client';

import React, { useEffect, useState } from 'react';
import { FolderTree } from 'lucide-react';
import { getCopy } from '@/lib/i18n';
import type { Locale, ProjectSpec } from '@/types/spec';

interface DomainStepPanelProps {
  locale: Locale;
  spec: ProjectSpec;
  onChange: (next: ProjectSpec) => void;
}

export function DomainStepPanel({ locale, spec, onChange }: DomainStepPanelProps) {
  const copy = getCopy(locale);
  const [entityInput, setEntityInput] = useState(spec.entities.join(', '));

  useEffect(() => {
    const joined = spec.entities.join(', ');
    if (joined !== entityInput.split(',').map((s) => s.trim()).filter(Boolean).join(', ')) {
      setEntityInput(joined);
    }
  }, [spec.entities, entityInput]);

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="spec-entities" className="block text-xs font-semibold text-[#6E717A] mb-1.5">
          {copy.wizard.entitiesLabel}
        </label>
        <input
          id="spec-entities"
          type="text"
          value={entityInput}
          onChange={(e) => {
            setEntityInput(e.target.value);
            const parsed = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
            onChange({ ...spec, entities: Array.from(new Set(parsed)) });
          }}
          placeholder={locale === 'id' ? 'User, Produk, Transaksi, Laporan' : 'Workspace, Invoice, AuditLog'}
          className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-3.5 py-2.5 text-sm font-mono text-[#141518] focus:outline-none focus:border-[#18191C]"
        />
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {spec.entities.length === 0 ? (
            <span className="text-xs text-[#9A9DA6]">{copy.wizard.entitiesHint}</span>
          ) : (
            spec.entities.map((entity) => (
              <span
                key={entity}
                className="rounded-full bg-[#18191C] text-[#D2F159] px-3 py-1 text-xs font-mono font-semibold"
              >
                {entity}
              </span>
            ))
          )}
        </div>
      </div>

      <div className="rounded-2xl bg-[#E8FBF6]/65 border border-[#7FE7D6]/40 p-3.5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0F766E] mb-2">
          <FolderTree className="w-3.5 h-3.5" />
          {copy.wizard.foldersLabel} ({spec.directoryHints.length})
        </div>
        {spec.directoryHints.length === 0 ? (
          <p className="text-xs text-[#6E717A]">{copy.wizard.foldersEmpty}</p>
        ) : (
          <div className="flex flex-wrap gap-1.5">
            {spec.directoryHints.map((dir) => (
              <span
                key={dir}
                className="rounded-full bg-white border border-black/[0.06] px-2.5 py-1 text-[11px] font-mono text-[#141518]"
              >
                {dir}/
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
