import LZString from 'lz-string';
import type { RunInput } from './simulate';

const VERSION = 1;

/** 世界線の状態を URL クエリ用の短い文字列にする */
export function encodeWorld(run: RunInput): string {
  const payload = [VERSION, run.seed, run.choices.join(''), run.policies.map((p) => (p ?? []).join('.')).join('|')];
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

export function decodeWorld(code: string): RunInput | null {
  try {
    const json = LZString.decompressFromEncodedURIComponent(code);
    if (!json) return null;
    const [v, seed, choiceStr, polStr] = JSON.parse(json);
    if (v !== VERSION || typeof seed !== 'number' || typeof choiceStr !== 'string') return null;
    const choices = choiceStr.split('').map(Number);
    if (choices.some((c: number) => !(c >= 0 && c <= 3))) return null;
    const policies: string[][] = typeof polStr === 'string' && polStr.length
      ? polStr.split('|').map((s: string) => (s ? s.split('.') : []))
      : [];
    return { seed, choices, policies };
  } catch {
    return null;
  }
}

export function shareUrl(run: RunInput): string {
  const base = typeof window !== 'undefined' ? `${window.location.origin}${window.location.pathname}` : '';
  return `${base}?w=${encodeWorld(run)}`;
}
