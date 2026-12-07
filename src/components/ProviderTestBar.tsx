'use client';

import React, { useState } from 'react';
import { Loader2, PlugZap, CheckCircle2, AlertCircle } from 'lucide-react';
import type { AIProvider, Locale } from '@/types/spec';

interface ProbeResponse {
  ok: boolean;
  latencyMs: number;
  models: string[];
  message: string;
}

interface ProviderTestBarProps {
  locale: Locale;
  provider: AIProvider;
  apiKey: string;
  baseUrl: string;
  selectedModel: string;
  onSelectModel: (model: string) => void;
}

export function ProviderTestBar({
  locale,
  provider,
  apiKey,
  baseUrl,
  selectedModel,
  onSelectModel,
}: ProviderTestBarProps) {
  const isId = locale === 'id';
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<ProbeResponse | null>(null);

  const runProbe = async () => {
    setTesting(true);
    try {
      const res = await fetch('/api/provider-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ provider, apiKey, baseUrl }),
      });
      const data: ProbeResponse = await res.json();
      setResult(data);
    } catch {
      setResult({
        ok: false,
        latencyMs: 0,
        models: [],
        message: isId
          ? 'Gagal menghubungi endpoint tes koneksi lokal.'
          : 'Network error contacting the local connection tester.',
      });
    } finally {
      setTesting(false);
    }
  };

  return (
    <div className="space-y-2.5">
      <button
        type="button"
        onClick={() => { void runProbe(); }}
        disabled={testing}
        className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#EFEBFD] hover:bg-[#C5B9F6]/50 disabled:opacity-60 text-[#18191C] border border-[#C5B9F6]/70 py-2 px-4 text-xs font-bold transition-colors"
      >
        {testing ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <PlugZap className="w-3.5 h-3.5" />
        )}
        {testing
          ? isId ? 'Mengetes Koneksi...' : 'Testing Connection...'
          : isId ? 'Tes Koneksi & Ambil Model' : 'Test Connection & Fetch Models'}
      </button>

      {result && (
        <div
          className={`rounded-2xl p-3 text-xs border space-y-2 ${
            result.ok
              ? 'bg-[#E8FBF6] border-[#7FE7D6] text-[#0F766E]'
              : 'bg-[#FFF1EB] border-[#FF9F7A] text-[#9A3412]'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-bold min-w-0">
              {result.ok ? (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              )}
              <span className="truncate">{result.message}</span>
            </span>
            {result.latencyMs > 0 && (
              <span className="font-mono text-[10px] font-bold px-2 py-0.5 rounded-full bg-white/80 shrink-0 tabular-nums">
                {result.latencyMs}ms
              </span>
            )}
          </div>

          {result.models.length > 0 && (
            <div>
              <span className="block text-[10px] font-semibold opacity-80 mb-1.5">
                {isId ? 'Klik model untuk langsung pakai:' : 'Click a live model to select:'}
              </span>
              <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto scroll-light pr-1">
                {result.models.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onSelectModel(m)}
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono font-semibold transition-colors ${
                      selectedModel === m
                        ? 'bg-[#18191C] text-[#D2F159]'
                        : 'bg-white text-[#141518] hover:bg-[#D2F159]'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
