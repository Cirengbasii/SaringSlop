'use client';

import React from 'react';
import {
  Copy,
  Check,
  Download,
  Sparkles,
  Loader2,
  Pencil,
  Eye,
  RotateCcw,
} from 'lucide-react';

interface OutputToolbarProps {
  mode: 'preview' | 'edit';
  onModeChange: (mode: 'preview' | 'edit') => void;
  isAiEnhanced: boolean;
  hasOverrides: boolean;
  onResetOverrides: () => void;
  isEnhancing: boolean;
  onEnhance: () => void;
  copied: boolean;
  onCopy: () => void;
  onDownloadZip: () => void;
}

export function OutputToolbar({
  mode,
  onModeChange,
  isAiEnhanced,
  hasOverrides,
  onResetOverrides,
  isEnhancing,
  onEnhance,
  copied,
  onCopy,
  onDownloadZip,
}: OutputToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
      <div className="flex items-center gap-2">
        <div className="inline-flex rounded-full bg-[#25272C] p-0.5">
          <button
            type="button"
            onClick={() => onModeChange('preview')}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              mode === 'preview' ? 'bg-white text-[#18191C]' : 'text-[#9CA0AB] hover:text-white'
            }`}
          >
            <Eye className="w-3 h-3" /> Preview
          </button>
          <button
            type="button"
            onClick={() => onModeChange('edit')}
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold ${
              mode === 'edit' ? 'bg-white text-[#18191C]' : 'text-[#9CA0AB] hover:text-white'
            }`}
          >
            <Pencil className="w-3 h-3" /> Edit
          </button>
        </div>

        {isAiEnhanced && (
          <span className="inline-flex items-center gap-1 rounded-full bg-[#C5B9F6]/20 text-[#C5B9F6] px-2.5 py-1 text-[11px] font-semibold">
            <Sparkles className="w-3 h-3" /> AI Enhanced
          </span>
        )}
        {hasOverrides && (
          <button
            type="button"
            onClick={onResetOverrides}
            className="inline-flex items-center gap-1 rounded-full bg-[#25272C] hover:bg-white/10 text-[#9CA0AB] hover:text-white px-2.5 py-1 text-[11px] font-medium"
          >
            <RotateCcw className="w-3 h-3" /> Reset
          </button>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onEnhance}
          disabled={isEnhancing}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#25272C] hover:bg-[#2F3239] disabled:opacity-60 text-[#F8F8FA] border border-white/10 px-3.5 py-1.5 text-xs font-semibold transition-colors"
        >
          {isEnhancing ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D2F159]" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-[#C5B9F6]" />
          )}
          {isEnhancing ? 'Enhancing...' : 'Enhance with AI'}
        </button>

        <button
          type="button"
          onClick={onCopy}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#25272C] hover:bg-[#2F3239] text-[#F8F8FA] px-3.5 py-1.5 text-xs font-semibold transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#D2F159]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>

        <button
          type="button"
          onClick={onDownloadZip}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#D2F159] hover:bg-[#C6E846] text-[#18191C] px-4 py-1.5 text-xs font-bold transition-colors"
        >
          <Download className="w-3.5 h-3.5" />
          Download Kit (.zip)
        </button>
      </div>
    </div>
  );
}
