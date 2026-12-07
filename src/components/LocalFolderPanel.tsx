'use client';

import React, { useState } from 'react';
import { FolderSync, Search, Loader2, AlertCircle, CheckCircle2, ArrowRight, Save } from 'lucide-react';
import { COMPILED_FILE_KEYS } from '@/lib/compiler';
import type { CompiledFileKey, CompiledKit, Locale, LocalScanResult } from '@/types/spec';

interface LocalFolderPanelProps {
  locale: Locale;
  folderPath: string;
  onFolderPathChange: (path: string) => void;
  kit: CompiledKit;
  onApplyLocalScan: (scan: LocalScanResult) => void;
}

export function LocalFolderPanel({ locale, folderPath, onFolderPathChange, kit, onApplyLocalScan }: LocalFolderPanelProps) {
  const isId = locale === 'id';
  const [scanning, setScanning] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scanResult, setScanResult] = useState<LocalScanResult | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<CompiledFileKey[]>([...COMPILED_FILE_KEYS]);
  const [writtenFiles, setWrittenFiles] = useState<string[]>([]);

  const runScan = async (target: string) => {
    const clean = target.trim();
    if (!clean) return;
    setScanning(true);
    setError(null);
    setWrittenFiles([]);
    try {
      const res = await fetch('/api/local-scan', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folderPath: clean }) });
      const data: { result?: LocalScanResult; error?: string } = await res.json();
      if (!res.ok || !data.result) { setError(data.error || (isId ? 'Gagal membaca folder lokal.' : 'Could not scan local folder.')); setScanResult(null); }
      else { setScanResult(data.result); onFolderPathChange(data.result.folderPath); }
    } catch { setError(isId ? 'Gagal menghubungi API lokal.' : 'Network error calling local scanner.'); }
    finally { setScanning(false); }
  };

  const runExport = async () => {
    const clean = folderPath.trim();
    if (!clean || selectedFiles.length === 0) return;
    setExporting(true);
    setError(null);
    try {
      const files: Partial<CompiledKit> = {};
      for (const key of selectedFiles) files[key] = kit[key];
      const res = await fetch('/api/local-export', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ folderPath: clean, files }) });
      const data: { written?: string[]; error?: string } = await res.json();
      if (!res.ok || !data.written) setError(data.error || (isId ? 'Gagal menulis file ke folder.' : 'Failed writing files to folder.'));
      else setWrittenFiles(data.written);
    } catch { setError(isId ? 'Gagal menghubungi API ekspor lokal.' : 'Network error calling local export.'); }
    finally { setExporting(false); }
  };

  const toggleFile = (key: CompiledFileKey) =>
    setSelectedFiles((prev) => (prev.includes(key) ? prev.filter((f) => f !== key) : [...prev, key]));

  return (
    <section className="bg-white rounded-[24px] border border-black/[0.05] shadow-[0_2px_10px_rgba(0,0,0,0.02)] p-5 lg:p-6 space-y-5">
      <div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8FBF6] text-[#0F766E] border border-[#7FE7D6]/70 px-3 py-1 text-[11px] font-bold mb-2">
          <FolderSync className="w-3.5 h-3.5" />
          {isId ? 'Folder Proyek Lokal • 127.0.0.1' : 'Local Project Folder • 127.0.0.1'}
        </span>
        <h2 className="font-display text-lg font-bold text-[#141518]">
          {isId ? 'Scan & Pasang Langsung ke Harddisk' : 'Scan & Write Directly to Your Disk'}
        </h2>
        <p className="text-xs text-[#6E717A] mt-0.5">
          {isId ? 'Baca struktur folder proyekmu dan pasang file aturan AI tanpa perlu ekstrak zip manual.' : 'Detect your local stack and write AI instruction files straight into your project folder.'}
        </p>
      </div>

      <div className="space-y-2.5">
        <div className="flex flex-col sm:flex-row gap-2">
          <input type="text" value={folderPath} onChange={(e) => onFolderPathChange(e.target.value)} placeholder={isId ? 'Contoh: D:\\proyek-kasir atau .' : 'e.g. D:\\my-app or .'} className="flex-1 rounded-full border border-black/10 bg-[#ECECEE]/70 px-4 py-2 text-xs font-mono text-[#141518] focus:outline-none focus:border-[#18191C]" />
          <button type="button" onClick={() => { void runScan(folderPath); }} disabled={scanning || !folderPath.trim()} className="inline-flex items-center justify-center gap-1.5 rounded-full bg-[#18191C] hover:bg-[#25272C] disabled:opacity-50 text-white px-4 py-2 text-xs font-bold shrink-0">
            {scanning ? <Loader2 className="w-3.5 h-3.5 animate-spin text-[#D2F159]" /> : <Search className="w-3.5 h-3.5 text-[#7FE7D6]" />}
            Scan Folder
          </button>
        </div>
        <button type="button" onClick={() => { onFolderPathChange('.'); void runScan('.'); }} className="rounded-full bg-[#E8FBF6] hover:bg-[#7FE7D6]/50 text-[#0F766E] px-3 py-1 text-[11px] font-bold transition-colors">
          {isId ? 'Scan Folder Ini (.)' : 'Scan Current Folder (.)'}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-2xl bg-[#FFF1EB] border border-[#FF9F7A]/70 p-3 text-xs text-[#9A3412]">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {scanResult && (
        <div className="rounded-[20px] bg-[#ECECEE]/65 border border-black/[0.06] p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display font-bold text-sm text-[#141518] truncate">{scanResult.folderName}</span>
            <span className="rounded-full bg-white px-2.5 py-0.5 text-[11px] font-mono text-[#6E717A]">{scanResult.packageManager} • {scanResult.testRunner}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {scanResult.detectedStack.map((s) => <span key={s} className="rounded-full bg-[#18191C] text-[#D2F159] px-2.5 py-0.5 text-[11px] font-semibold">{s}</span>)}
          </div>
          {scanResult.existingRuleFiles.length > 0 && (
            <p className="text-[11px] text-[#0F766E] font-medium">
              {isId ? 'File aturan sudah ada: ' : 'Existing rules found: '}
              <span className="font-mono">{scanResult.existingRuleFiles.join(', ')}</span>
            </p>
          )}
          {scanResult.rootDirectories.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {scanResult.rootDirectories.slice(0, 8).map((d) => <span key={d} className="rounded-full bg-white px-2 py-0.5 text-[10px] font-mono text-[#141518]">{d}/</span>)}
            </div>
          )}
          <button type="button" onClick={() => onApplyLocalScan(scanResult)} className="w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#D2F159] hover:bg-[#C6E846] text-[#18191C] py-2 text-xs font-bold">
            {isId ? 'Terapkan ke Compiler' : 'Apply to Compiler'} <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      <div className="pt-4 border-t border-black/[0.06] space-y-3">
        <span className="block text-xs font-bold text-[#141518]">
          {isId ? `B. Pasang File Terpilih (${selectedFiles.length}/8)` : `B. Write Selected Files (${selectedFiles.length}/8)`}
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {COMPILED_FILE_KEYS.map((key) => {
            const checked = selectedFiles.includes(key);
            return (
              <label key={key} className={`flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-[11px] font-mono cursor-pointer border ${checked ? 'bg-[#E8FBF6]/70 border-[#7FE7D6] text-[#141518]' : 'bg-[#ECECEE]/50 border-transparent text-[#6E717A]'}`}>
                <input type="checkbox" checked={checked} onChange={() => toggleFile(key)} className="accent-[#18191C]" />
                <span className="truncate">{key}</span>
              </label>
            );
          })}
        </div>
        <button type="button" onClick={() => { void runExport(); }} disabled={exporting || !folderPath.trim() || selectedFiles.length === 0} className="w-full inline-flex items-center justify-center gap-2 rounded-full bg-[#7FE7D6] hover:bg-[#6ADCC9] disabled:opacity-50 text-[#18191C] py-2.5 text-xs font-bold transition-colors">
          {exporting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          {isId ? 'Pasang Langsung ke Folder' : 'Write Directly to Folder'}
        </button>
        {writtenFiles.length > 0 && (
          <div className="rounded-2xl bg-[#E8FBF6] border border-[#7FE7D6] p-3 text-xs text-[#0F766E] space-y-1">
            <div className="flex items-center gap-1.5 font-bold"><CheckCircle2 className="w-4 h-4" />{isId ? `${writtenFiles.length} file berhasil dipasang!` : `${writtenFiles.length} files written successfully!`}</div>
            <p className="font-mono text-[11px] break-all">{writtenFiles.join(', ')}</p>
          </div>
        )}
      </div>
    </section>
  );
}
