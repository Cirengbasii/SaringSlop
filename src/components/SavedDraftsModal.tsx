'use client';

import React, { useState } from 'react';
import { X, BookmarkPlus, Trash2, FolderOpen, Clock } from 'lucide-react';
import { getCopy } from '@/lib/i18n';
import type { Locale, ProjectSpec, SavedDraft } from '@/types/spec';

interface SavedDraftsModalProps {
  locale: Locale;
  isOpen: boolean;
  currentSpec: ProjectSpec;
  drafts: SavedDraft[];
  onSaveDraft: (label: string) => void;
  onLoadDraft: (draft: SavedDraft) => void;
  onDeleteDraft: (id: string) => void;
  onClose: () => void;
}

export function SavedDraftsModal({
  locale,
  isOpen,
  currentSpec,
  drafts,
  onSaveDraft,
  onLoadDraft,
  onDeleteDraft,
  onClose,
}: SavedDraftsModalProps) {
  const [label, setLabel] = useState('');
  const copy = getCopy(locale);
  const isId = locale === 'id';

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = label.trim() || currentSpec.projectName || copy.topBar.untitled;
    onSaveDraft(trimmed);
    setLabel('');
  };

  const getTypeLabel = (type: ProjectSpec['archetype']) =>
    copy.projectTypes.find((item) => item.id === type)?.label ?? type;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drafts-modal-title"
    >
      <div className="w-full max-w-lg bg-white rounded-[24px] border border-black/[0.06] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <h2 id="drafts-modal-title" className="font-display text-lg font-bold text-[#141518]">
              {copy.nav.drafts}
            </h2>
            <p className="text-xs text-[#6E717A]">
              {isId
                ? 'Simpan salinan spesifikasi proyekmu secara lokal dan buka kembali kapan saja.'
                : 'Snapshot and reload your local project specs anytime.'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isId ? 'Tutup modal draft' : 'Close drafts modal'}
            className="w-8 h-8 rounded-full bg-[#ECECEE] hover:bg-black/10 flex items-center justify-center text-[#141518]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex gap-2 mb-5">
          <input
            type="text"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder={
              isId
                ? `Simpan "${currentSpec.projectName || copy.topBar.untitled}"...`
                : `Snapshot "${currentSpec.projectName || copy.topBar.untitled}"...`
            }
            className="flex-1 rounded-full border border-black/10 bg-[#ECECEE]/70 px-4 py-2.5 text-sm text-[#141518] focus:outline-none focus:border-[#18191C]"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#18191C] hover:bg-[#25272C] text-white px-4 py-2.5 text-sm font-semibold shrink-0 transition-colors"
          >
            <BookmarkPlus className="w-4 h-4 text-[#D2F159]" />
            {isId ? 'Simpan' : 'Save'}
          </button>
        </form>

        <div className="max-h-72 overflow-y-auto scroll-light space-y-2.5 pr-1">
          {drafts.length === 0 ? (
            <div className="rounded-2xl bg-[#ECECEE]/60 p-6 text-center text-xs text-[#6E717A]">
              {isId
                ? 'Belum ada draft tersimpan. Klik Simpan di atas untuk menyimpan versi proyekmu.'
                : 'No saved drafts yet. Save your active spec above to keep local versions.'}
            </div>
          ) : (
            drafts.map((draft) => (
              <div
                key={draft.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-black/[0.06] bg-[#ECECEE]/40 p-3.5"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#141518] truncate">{draft.name}</span>
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white text-[#6E717A] border border-black/[0.05]">
                      {getTypeLabel(draft.spec.archetype)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-[11px] text-[#6E717A]">
                    <Clock className="w-3 h-3 shrink-0" />
                    <span>{new Date(draft.updatedAt).toLocaleString(isId ? 'id-ID' : 'en-US')}</span>
                    <span>•</span>
                    <span className="truncate">
                      {draft.spec.techStack.slice(0, 3).join(', ') || (isId ? 'Tanpa stack' : 'No stack')}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => { onLoadDraft(draft); onClose(); }}
                    className="inline-flex items-center gap-1 rounded-full bg-[#D2F159] hover:bg-[#C6E846] text-[#18191C] px-3 py-1.5 text-xs font-bold transition-colors"
                  >
                    <FolderOpen className="w-3.5 h-3.5" />
                    {isId ? 'Muat' : 'Load'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteDraft(draft.id)}
                    aria-label={`${isId ? 'Hapus' : 'Delete'} ${draft.name}`}
                    className="w-8 h-8 rounded-full hover:bg-black/10 text-[#6E717A] hover:text-red-600 flex items-center justify-center transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
