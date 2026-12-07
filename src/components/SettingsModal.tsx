'use client';

import React, { useEffect, useState } from 'react';
import { X, Eye, EyeOff, Cpu, ShieldCheck, Trash2 } from 'lucide-react';
import { ProviderTestBar } from '@/components/ProviderTestBar';
import { createDefaultBYOK, PROVIDER_CATALOG, PROVIDER_ORDER } from '@/lib/providers';
import type { AIProvider, BYOKSettings, Locale } from '@/types/spec';

interface SettingsModalProps {
  locale: Locale;
  isOpen: boolean;
  settings: BYOKSettings;
  onSave: (next: BYOKSettings) => void;
  onClose: () => void;
}

export function SettingsModal({ locale, isOpen, settings, onSave, onClose }: SettingsModalProps) {
  const isId = locale === 'id';
  const [provider, setProvider] = useState<AIProvider>(settings.provider);
  const [baseUrl, setBaseUrl] = useState(settings.baseUrl);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const meta = PROVIDER_CATALOG[settings.provider] ?? PROVIDER_CATALOG['9router'];
    setProvider(settings.provider);
    setBaseUrl(settings.baseUrl || meta.defaultBaseUrl);
    setApiKey(settings.apiKey);
    setModel(settings.model || meta.defaultModel);
    setShowKey(false);
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const meta = PROVIDER_CATALOG[provider];
  const selectProvider = (next: AIProvider) => {
    const nextMeta = PROVIDER_CATALOG[next];
    setProvider(next);
    setBaseUrl(nextMeta.defaultBaseUrl);
    setModel(nextMeta.defaultModel);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ provider, baseUrl: baseUrl.trim() || meta.defaultBaseUrl, apiKey: apiKey.trim(), model: model.trim() || meta.defaultModel });
    onClose();
  };

  const handleReset = () => {
    const reset = createDefaultBYOK('9router');
    setProvider(reset.provider);
    setBaseUrl(reset.baseUrl);
    setApiKey('');
    setModel(reset.model);
    onSave(reset);
  };

  const inputCls = 'w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-3.5 py-2 text-xs font-mono text-[#141518] focus:outline-none focus:border-[#18191C]';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" role="dialog" aria-modal="true" aria-labelledby="byok-modal-title">
      <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto scroll-light bg-white rounded-[24px] border border-black/[0.06] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-[#18191C] text-[#D2F159] flex items-center justify-center shrink-0"><Cpu className="w-4 h-4" /></span>
            <div>
              <h2 id="byok-modal-title" className="font-display text-lg font-bold text-[#141518]">
                {isId ? 'Koneksi AI & 9Router' : 'AI Gateway & 9Router Setup'}
              </h2>
              <p className="text-xs text-[#6E717A]">
                {isId ? 'Tersimpan lokal di browser. Cocok untuk 9Router, Ollama & API cloud.' : 'Saved strictly in local browser storage. Supports 9Router, Ollama & cloud APIs.'}
              </p>
            </div>
          </div>
          <button type="button" onClick={onClose} aria-label="Close settings" className="w-8 h-8 rounded-full bg-[#ECECEE] hover:bg-black/10 flex items-center justify-center text-[#141518]">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {PROVIDER_ORDER.map((id) => {
              const item = PROVIDER_CATALOG[id];
              const active = provider === id;
              return (
                <button key={id} type="button" onClick={() => selectProvider(id)} className={`text-left rounded-2xl px-3 py-2 border transition-colors ${active ? 'bg-[#18191C] text-white border-[#18191C]' : 'bg-[#ECECEE]/70 text-[#141518] border-transparent hover:border-black/15'}`}>
                  <span className="block text-xs font-bold truncate">{item.shortLabel}</span>
                  <span className={`block text-[10px] font-mono ${active ? 'text-[#D2F159]' : 'text-[#6E717A]'}`}>{item.badge}</span>
                </button>
              );
            })}
          </div>

          <p className="rounded-2xl bg-[#ECECEE]/70 px-3.5 py-2.5 text-xs text-[#141518]">{isId ? meta.hintId : meta.hintEn}</p>

          <div>
            <label htmlFor="byok-url" className="block text-xs font-semibold text-[#6E717A] mb-1">Base URL</label>
            <input id="byok-url" type="text" value={baseUrl} onChange={(e) => setBaseUrl(e.target.value)} placeholder={meta.defaultBaseUrl} className={inputCls} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="byok-api-key" className="block text-xs font-semibold text-[#6E717A] mb-1">
                API Key {!meta.requiresKey && <span className="text-[#0F766E]">({isId ? 'Opsional' : 'Optional'})</span>}
              </label>
              <div className="relative">
                <input id="byok-api-key" type={showKey ? 'text' : 'password'} value={apiKey} onChange={(e) => setApiKey(e.target.value)} placeholder={meta.keyPlaceholder} autoComplete="off" className={`${inputCls} pr-9`} />
                <button type="button" onClick={() => setShowKey((p) => !p)} aria-label="Toggle API key" className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6E717A]">
                  {showKey ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="byok-model" className="block text-xs font-semibold text-[#6E717A] mb-1">Model ID</label>
              <input id="byok-model" type="text" value={model} onChange={(e) => setModel(e.target.value)} placeholder={meta.defaultModel} className={inputCls} />
            </div>
          </div>

          <ProviderTestBar locale={locale} provider={provider} apiKey={apiKey} baseUrl={baseUrl} selectedModel={model} onSelectModel={setModel} />

          <div className="flex items-start gap-2 rounded-2xl bg-[#E8FBF6] p-3 text-xs text-[#0F766E]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{isId ? 'Compiler utama jalan 100% offline tanpa AI. Koneksi ini hanya dipakai saat klik Poles via AI.' : 'Core compilation works 100% offline. Gateway is only called when clicking Polish with AI.'}</span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button type="button" onClick={handleReset} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#6E717A] hover:text-[#141518] hover:bg-[#ECECEE]">
              <Trash2 className="w-3.5 h-3.5" /> Reset
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-xs font-semibold text-[#6E717A] hover:bg-[#ECECEE]">{isId ? 'Batal' : 'Cancel'}</button>
              <button type="submit" className="rounded-full bg-[#D2F159] hover:bg-[#C6E846] text-[#18191C] px-5 py-2 text-xs font-bold">{isId ? 'Simpan Pengaturan' : 'Save Setup'}</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
