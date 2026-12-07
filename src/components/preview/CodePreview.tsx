'use client';

import React from 'react';

interface CodePreviewProps {
  content: string;
  searchQuery: string;
}

function getLineColorClass(line: string): string {
  const trimmed = line.trim();
  if (trimmed.startsWith('#')) return 'text-[#D2F159] font-semibold';
  if (trimmed.startsWith('---') || trimmed.startsWith('```')) return 'text-[#C5B9F6]';
  if (trimmed.startsWith('- ') || trimmed.startsWith('* ') || /^\d+\./.test(trimmed)) {
    return 'text-[#F8F8FA]';
  }
  if (trimmed.startsWith('>')) return 'text-[#C5B9F6] italic';
  return 'text-[#D4D6DD]';
}

function renderHighlightedLine(line: string, query: string): React.ReactNode {
  const q = query.trim();
  if (!q) return line || ' ';
  const lowerLine = line.toLowerCase();
  const lowerQuery = q.toLowerCase();
  const idx = lowerLine.indexOf(lowerQuery);
  if (idx === -1) return line || ' ';

  return (
    <>
      {line.slice(0, idx)}
      <mark className="bg-[#D2F159] text-[#18191C] rounded px-0.5 font-semibold">
        {line.slice(idx, idx + q.length)}
      </mark>
      {line.slice(idx + q.length)}
    </>
  );
}

export function CodePreview({ content, searchQuery }: CodePreviewProps) {
  const lines = content.split('\n');
  const query = searchQuery.trim().toLowerCase();

  return (
    <div className="h-[460px] overflow-auto scroll-dark rounded-2xl bg-[#131417] border border-white/[0.06] p-4 font-mono text-xs leading-relaxed">
      {lines.map((line, idx) => {
        const isMatch = Boolean(query) && line.toLowerCase().includes(query);
        const dimmed = Boolean(query) && !isMatch;
        return (
          <div
            key={idx}
            className={`grid grid-cols-[36px_1fr] gap-3 px-1.5 rounded ${
              isMatch ? 'bg-[#D2F159]/10' : ''
            } ${dimmed ? 'opacity-35' : ''}`}
          >
            <span className="select-none text-right text-[#6E717A] tabular-nums">
              {idx + 1}
            </span>
            <span className={`whitespace-pre-wrap break-words ${getLineColorClass(line)}`}>
              {renderHighlightedLine(line, searchQuery)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
