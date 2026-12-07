'use client';

import React, { useEffect, useState } from 'react';
import { X, Eye, EyeOff, KeyRound, ShieldCheck, Trash2 } from 'lucide-react';
import type { AIProvider, BYOKSettings } from '@/types/spec';

interface SettingsModalProps {
  isOpen: boolean;
  settings: BYOKSettings;
  onSave: (next: BYOKSettings) => void;
  onClose: () => void;
}

const DEFAULT_MODELS: Record<AIProvider, string> = {
  gemini: 'gemini-2.5-flash',
  openrouter: 'google/gemini-2.5-flash',
};

export function SettingsModal({ isOpen, settings, onSave, onClose }: SettingsModalProps) {
  const [provider, setProvider] = useState<AIProvider>(settings.provider);
  const [apiKey, setApiKey] = useState(settings.apiKey);
  const [model, setModel] = useState(settings.model || DEFAULT_MODELS[settings.provider]);
  const [showKey, setShowKey] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setProvider(settings.provider);
    setApiKey(settings.apiKey);
    setModel(settings.model || DEFAULT_MODELS[settings.provider]);
    setShowKey(false);
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({ provider, apiKey: apiKey.trim(), model: model.trim() || DEFAULT_MODELS[provider] });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="byok-modal-title"
    >
      <div className="w-full max-w-md bg-white rounded-[24px] border border-black/[0.06] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div className="flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-full bg-[#18191C] text-[#D2F159] flex items-center justify-center">
              <KeyRound className="w-4 h-4" />
            </span>
            <div>
              <h2 id="byok-modal-title" className="font-display text-lg font-bold text-[#141518]">BYOK AI Engine</h2>
              <p className="text-xs text-[#6E717A]">Stored strictly in browser localStorage.</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings modal"
            className="w-8 h-8 rounded-full bg-[#ECECEE] hover:bg-black/10 flex items-center justify-center text-[#141518]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            {(['gemini', 'openrouter'] as const).map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => { setProvider(item); setModel(DEFAULT_MODELS[item]); }}
                className={`rounded-full py-2.5 px-4 text-sm font-semibold border transition-colors ${
                  provider === item
                    ? 'bg-[#18191C] text-white border-[#18191C]'
                    : 'bg-[#ECECEE] text-[#141518] border-transparent hover:border-black/15'
                }`}
              >
                {item === 'gemini' ? 'Google Gemini' : 'OpenRouter'}
              </button>
            ))}
          </div>

          <div>
            <label htmlFor="byok-api-key" className="block text-xs font-semibold uppercase tracking-wider text-[#6E717A] mb-1.5">API Key</label>
            <div className="relative">
              <input
                id="byok-api-key"
                type={showKey ? 'text' : 'password'}
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder={provider === 'gemini' ? 'AIzaSy...' : 'sk-or-v1-...'}
                autoComplete="off"
                className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-4 py-2.5 pr-11 text-sm font-mono text-[#141518] focus:outline-none focus:border-[#18191C]"
              />
              <button
                type="button"
                onClick={() => setShowKey((prev) => !prev)}
                aria-label={showKey ? 'Hide API key' : 'Show API key'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6E717A] hover:text-[#141518]"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="byok-model" className="block text-xs font-semibold uppercase tracking-wider text-[#6E717A] mb-1.5">Model ID</label>
            <input
              id="byok-model"
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder={DEFAULT_MODELS[provider]}
              className="w-full rounded-2xl border border-black/10 bg-[#ECECEE]/60 px-4 py-2.5 text-sm font-mono text-[#141518] focus:outline-none focus:border-[#18191C]"
            />
          </div>

          <div className="flex items-start gap-2 rounded-2xl bg-[#EFEBFD] p-3 text-xs text-[#141518]">
            <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-[#18191C]" />
            <span>Core compilation works 100% offline. Keys are only sent when clicking Enhance with AI.</span>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => { setApiKey(''); onSave({ provider, apiKey: '', model: DEFAULT_MODELS[provider] }); }}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold text-[#6E717A] hover:text-[#141518] hover:bg-[#ECECEE]"
            >
              <Trash2 className="w-3.5 h-3.5" /> Clear
            </button>
            <div className="flex items-center gap-2">
              <button type="button" onClick={onClose} className="rounded-full px-4 py-2 text-sm font-medium text-[#6E717A] hover:bg-[#ECECEE]">Cancel</button>
              <button type="submit" className="rounded-full bg-[#D2F159] hover:bg-[#C6E846] text-[#18191C] px-5 py-2 text-sm font-bold">Save Key</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
