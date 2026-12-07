'use client';

import React from 'react';
import {
  Star,
  CheckCircle2,
  Package,
  TestTube2,
  FolderTree,
  ArrowRight,
} from 'lucide-react';
import type { GitHubAuditResult, Locale } from '@/types/spec';

interface AuditResultCardProps {
  locale: Locale;
  audit: GitHubAuditResult;
  onApply: (audit: GitHubAuditResult) => void;
}

export function AuditResultCard({ locale, audit, onApply }: AuditResultCardProps) {
  const isId = locale === 'id';

  return (
    <div className="rounded-[20px] bg-[#ECECEE]/60 border border-black/[0.06] p-4 space-y-3.5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#18191C]" />
            <span className="font-display font-bold text-base text-[#141518]">
              {audit.fullName}
            </span>
          </div>
          <p className="text-xs text-[#6E717A] mt-1">{audit.description}</p>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-xs font-bold text-[#141518] tabular-nums">
          <Star className="w-3.5 h-3.5 fill-[#D2F159] text-[#18191C]" />
          {audit.stars.toLocaleString(isId ? 'id-ID' : 'en-US')}
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
        <div className="rounded-2xl bg-white p-2.5">
          <span className="block text-[10px] uppercase text-[#6E717A]">
            {isId ? 'Bahasa' : 'Language'}
          </span>
          <span className="font-semibold text-[#141518]">{audit.primaryLanguage}</span>
        </div>
        <div className="rounded-2xl bg-white p-2.5">
          <span className="block text-[10px] uppercase text-[#6E717A]">Manifest</span>
          <span className="font-mono font-semibold text-[#141518]">{audit.manifestFound}</span>
        </div>
        <div className="rounded-2xl bg-white p-2.5">
          <span className="flex items-center gap-1 text-[10px] uppercase text-[#6E717A]">
            <TestTube2 className="w-3 h-3" /> {isId ? 'Pengujian' : 'Tests'}
          </span>
          <span className="font-semibold text-[#141518]">{audit.testRunner}</span>
        </div>
        <div className="rounded-2xl bg-white p-2.5">
          <span className="flex items-center gap-1 text-[10px] uppercase text-[#6E717A]">
            <Package className="w-3 h-3" /> {isId ? 'Paket' : 'Pkg Mgr'}
          </span>
          <span className="font-mono font-semibold text-[#141518]">{audit.packageManager}</span>
        </div>
      </div>

      <div>
        <span className="block text-[11px] font-semibold text-[#6E717A] mb-1.5">
          {isId ? 'Teknologi Terdeteksi' : 'Detected Stack'}
        </span>
        <div className="flex flex-wrap gap-1.5">
          {audit.detectedStack.map((item) => (
            <span
              key={item}
              className="rounded-full bg-[#18191C] text-[#D2F159] px-2.5 py-1 text-[11px] font-semibold"
            >
              {item}
            </span>
          ))}
        </div>
      </div>

      {audit.rootDirectories.length > 0 && (
        <div>
          <span className="flex items-center gap-1 text-[11px] font-semibold text-[#6E717A] mb-1.5">
            <FolderTree className="w-3.5 h-3.5" />
            {isId ? 'Folder Proyek Terdeteksi' : 'Root & Source Directories'}
          </span>
          <div className="flex flex-wrap gap-1.5">
            {audit.rootDirectories.slice(0, 10).map((dir) => (
              <span
                key={dir}
                className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-mono text-[#141518]"
              >
                {dir}/
              </span>
            ))}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => onApply(audit)}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#D2F159] hover:bg-[#C6E846] text-[#18191C] py-2.5 text-sm font-bold transition-colors"
      >
        {isId ? 'Terapkan ke Compiler' : 'Apply to Compiler'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
