import type { CompiledKit, TokenEstimate, TokenStatus } from '@/types/spec';

const CODE_SYMBOL_REGEX = /[{}()[\]<>:;.,=+\-*/\\|`~"'@#$%^&?!]/g;
const OPTIMAL_LIMIT = 1800;
const MODERATE_LIMIT = 2500;

function resolveTokenStatus(tokens: number): TokenStatus {
  if (tokens <= OPTIMAL_LIMIT) return 'optimal';
  if (tokens <= MODERATE_LIMIT) return 'moderate';
  return 'bloated';
}

function buildStatusLabel(tokens: number, status: TokenStatus): string {
  const formatted = tokens.toLocaleString('en-US');
  if (status === 'optimal') {
    return `~${formatted} tokens • Optimal for context window`;
  }
  if (status === 'moderate') {
    return `~${formatted} tokens • Moderate context load`;
  }
  return `~${formatted} tokens • Context bloat risk (>2,500)`;
}

export function estimateTokens(content: string): TokenEstimate {
  const trimmed = content.trim();
  const chars = content.length;

  if (!trimmed) {
    return {
      tokens: 0,
      words: 0,
      chars: 0,
      status: 'optimal',
      label: buildStatusLabel(0, 'optimal'),
    };
  }

  const words = trimmed.split(/\s+/).length;
  const codeSymbols = (content.match(CODE_SYMBOL_REGEX) ?? []).length;
  const tokens = Math.max(1, Math.round(chars / 3.8 + codeSymbols * 0.15));
  const status = resolveTokenStatus(tokens);

  return {
    tokens,
    words,
    chars,
    status,
    label: buildStatusLabel(tokens, status),
  };
}

export function estimateTotalKitTokens(kit: CompiledKit): number {
  return Object.values(kit).reduce(
    (total, fileContent) => total + estimateTokens(fileContent).tokens,
    0,
  );
}
