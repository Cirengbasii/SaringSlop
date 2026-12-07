'use client';

import React, { useState } from 'react';
import { GitBranch, Loader2, AlertCircle } from 'lucide-react';
import { AuditResultCard } from '@/components/wizard/AuditResultCard';
import type { GitHubAuditResult, Locale } from '@/types/spec';

interface RepoAuditorProps {
  locale: Locale;
  onApplyAudit: (audit: GitHubAuditResult) => void;
}

const EXAMPLE_REPOS = ['vercel/next.js', 'tiangolo/fastapi', 'shadcn-ui/ui'];

export function RepoAuditor({ locale, onApplyAudit }: RepoAuditorProps) {
  const [repoInput, setRepoInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [audit, setAudit] = useState<GitHubAuditResult | null>(null);
  const isId = locale === 'id';

  const runAudit = async (target: string) => {
    const query = target.trim();
    if (!query) return;
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/github?repo=${encodeURIComponent(query)}`);
      const data: { result?: GitHubAuditResult; error?: string } = await res.json();
      if (!res.ok || !data.result) {
        setError(
          data.error ||
            (isId
              ? 'Tidak bisa membaca repo GitHub publik ini.'
              : 'Could not inspect this public GitHub repository.'),
        );
        setAudit(null);
      } else {
        setAudit(data.result);
      }
    } catch {
      setError(
        isId
          ? 'Gagal terhubung ke endpoint pemeriksaan GitHub.'
          : 'Network error while contacting the repository auditor.',
      );
      setAudit(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runAudit(repoInput);
  };

  return (
    <section className="bg-white rounded-[24px] border border-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-5 lg:p-6">
      <div className="mb-4">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-[#EFEBFD] text-[#141518] px-3 py-1 text-[11px] font-bold mb-2">
          <GitBranch className="w-3.5 h-3.5" />
          {isId ? 'Cek Repo GitHub Publik' : 'Public GitHub Repo Auditor'}
        </div>
        <h2 className="font-display text-lg font-bold text-[#141518]">
          {isId ? 'Baca Struktur Proyek dari GitHub' : 'Inspect Existing GitHub Codebases'}
        </h2>
        <p className="text-xs text-[#6E717A] mt-0.5">
          {isId ? (
            <>Tempel tautan repo publik atau <span className="font-mono">owner/repo</span> untuk deteksi teknologi, runner tes, dan susunan folder otomatis.</>
          ) : (
            <>Paste any public GitHub URL or <span className="font-mono">owner/repo</span> to detect stack, test runner, and folder boundaries.</>
          )}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2 mb-3">
        <input
          type="text"
          value={repoInput}
          onChange={(e) => setRepoInput(e.target.value)}
          placeholder="https://github.com/owner/repo"
          aria-label={isId ? 'URL repositori GitHub' : 'GitHub repository URL'}
          className="flex-1 rounded-full border border-black/10 bg-[#ECECEE]/70 px-4 py-2.5 text-sm font-mono text-[#141518] focus:outline-none focus:border-[#18191C]"
        />
        <button
          type="submit"
          disabled={isLoading || !repoInput.trim()}
          className="inline-flex items-center justify-center gap-2 rounded-full bg-[#18191C] hover:bg-[#25272C] disabled:opacity-50 text-white px-5 py-2.5 text-sm font-semibold transition-colors shrink-0"
        >
          {isLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-[#D2F159]" />
          ) : isId ? (
            'Cek Repo'
          ) : (
            'Audit Repo'
          )}
        </button>
      </form>

      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        <span className="text-[11px] font-semibold text-[#6E717A] mr-1">
          {isId ? 'Coba repo contoh:' : 'Try public repo:'}
        </span>
        {EXAMPLE_REPOS.map((repo) => (
          <button
            key={repo}
            type="button"
            onClick={() => {
              setRepoInput(`https://github.com/${repo}`);
              void runAudit(repo);
            }}
            className="rounded-full bg-[#ECECEE] hover:bg-[#D2F159] text-[#141518] px-3 py-1 text-xs font-mono font-medium transition-colors"
          >
            {repo}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-2xl bg-[#FFF1EB] border border-[#FF9F7A]/60 p-3.5 text-xs text-[#9A3412] mb-4">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {audit && <AuditResultCard locale={locale} audit={audit} onApply={onApplyAudit} />}
    </section>
  );
}
