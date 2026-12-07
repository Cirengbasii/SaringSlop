import type { AIProvider, BYOKSettings } from '@/types/spec';

export interface ProviderMeta {
  id: AIProvider;
  label: string;
  shortLabel: string;
  badge: string;
  defaultBaseUrl: string;
  defaultModel: string;
  requiresKey: boolean;
  keyPlaceholder: string;
  hintId: string;
  hintEn: string;
}

export const PROVIDER_ORDER: AIProvider[] = [
  '9router',
  'ollama',
  'gemini',
  'openrouter',
  'openai',
  'anthropic',
  'custom',
];

export const PROVIDER_CATALOG: Record<AIProvider, ProviderMeta> = {
  '9router': {
    id: '9router',
    label: '9Router (Local Gateway)',
    shortLabel: '9Router',
    badge: 'Local :20128',
    defaultBaseUrl: 'http://localhost:20128/v1',
    defaultModel: 'default',
    requiresKey: false,
    keyPlaceholder: 'Optional on local loopback (or 9Router key)',
    hintId: 'Jalankan 9router di komputer kamu (port default 20128), lalu klik Tes Koneksi untuk ambil daftar model/combo.',
    hintEn: 'Run 9router locally (default port 20128), then click Test Connection to fetch your live models & combos.',
  },
  ollama: {
    id: 'ollama',
    label: 'Ollama / LM Studio (Offline)',
    shortLabel: 'Ollama',
    badge: '100% Offline',
    defaultBaseUrl: 'http://localhost:11434/v1',
    defaultModel: 'qwen2.5-coder:7b',
    requiresKey: false,
    keyPlaceholder: 'Not needed for local Ollama / LM Studio',
    hintId: 'Gratis 100% tanpa internet. Untuk LM Studio, ganti port URL menjadi http://localhost:1234/v1.',
    hintEn: '100% offline local models. For LM Studio, change the Base URL to http://localhost:1234/v1.',
  },
  gemini: {
    id: 'gemini',
    label: 'Google Gemini',
    shortLabel: 'Gemini',
    badge: 'Cloud API',
    defaultBaseUrl: 'https://generativelanguage.googleapis.com/v1beta',
    defaultModel: 'gemini-2.5-flash',
    requiresKey: true,
    keyPlaceholder: 'AIzaSy...',
    hintId: 'Pakai API key dari Google AI Studio. Key hanya tersimpan di browser lokal kamu.',
    hintEn: 'Use a key from Google AI Studio. Keys stay strictly in your local browser storage.',
  },
  openrouter: {
    id: 'openrouter',
    label: 'OpenRouter',
    shortLabel: 'OpenRouter',
    badge: 'Multi-Model',
    defaultBaseUrl: 'https://openrouter.ai/api/v1',
    defaultModel: 'google/gemini-2.5-flash',
    requiresKey: true,
    keyPlaceholder: 'sk-or-v1-...',
    hintId: 'Satu key untuk akses Claude, Gemini, DeepSeek, dan model gratis di OpenRouter.',
    hintEn: 'One key for Claude, Gemini, DeepSeek, and free community models on OpenRouter.',
  },
  openai: {
    id: 'openai',
    label: 'OpenAI',
    shortLabel: 'OpenAI',
    badge: 'Cloud API',
    defaultBaseUrl: 'https://api.openai.com/v1',
    defaultModel: 'gpt-4o-mini',
    requiresKey: true,
    keyPlaceholder: 'sk-proj-...',
    hintId: 'Koneksi langsung ke API OpenAI (GPT-4o mini, GPT-4.1 mini, dll).',
    hintEn: 'Direct connection to OpenAI API (GPT-4o mini, GPT-4.1 mini, etc.).',
  },
  anthropic: {
    id: 'anthropic',
    label: 'Anthropic Claude',
    shortLabel: 'Claude',
    badge: 'Cloud API',
    defaultBaseUrl: 'https://api.anthropic.com/v1',
    defaultModel: 'claude-3-5-haiku-latest',
    requiresKey: true,
    keyPlaceholder: 'sk-ant-...',
    hintId: 'Koneksi langsung ke API Anthropic Messages untuk seri Claude.',
    hintEn: 'Direct connection to the Anthropic Messages API for Claude models.',
  },
  custom: {
    id: 'custom',
    label: 'Groq / DeepSeek / Custom URL',
    shortLabel: 'Custom AI',
    badge: 'OpenAI-Compat',
    defaultBaseUrl: 'https://api.groq.com/openai/v1',
    defaultModel: 'llama-3.3-70b-versatile',
    requiresKey: true,
    keyPlaceholder: 'gsk_... or sk-...',
    hintId: 'Cocok untuk Groq, DeepSeek (https://api.deepseek.com/v1), vLLM, atau proxy OpenAI lokal lainnya.',
    hintEn: 'Works with Groq, DeepSeek (https://api.deepseek.com/v1), vLLM, or any OpenAI-compatible gateway.',
  },
};

export function createDefaultBYOK(provider: AIProvider = '9router'): BYOKSettings {
  const meta = PROVIDER_CATALOG[provider];
  return {
    provider,
    apiKey: '',
    baseUrl: meta.defaultBaseUrl,
    model: meta.defaultModel,
  };
}

export function isProviderReady(settings: BYOKSettings): boolean {
  const meta = PROVIDER_CATALOG[settings.provider] ?? PROVIDER_CATALOG['9router'];
  if (!meta.requiresKey) return Boolean(settings.baseUrl.trim());
  return Boolean(settings.apiKey.trim());
}
