import SW from '../../../public/alexander/scene_words.json';

/** VO word timing for the full video (scene_words.json, VO seconds on the 1.10x timeline). Beats are keyed to the
 * spoken word, so a visual lands on its word: wt(22, 'Sarissa') is when "Sarissa" starts in scene 22. */
type Scene = { start: number; end: number; title: string; chapter: string; words: [number, number, string][] };
const S = SW as unknown as Record<string, Scene>;
const norm = (w: string) => w.replace(/[।,.?!'"‘’“”:;()\-–—]/g, '').toLowerCase();

export const scene = (n: number) => S[String(n)];
export const S0 = (n: number) => S[String(n)].start;
export const S1 = (n: number) => S[String(n)].end;

/** start (or end) of the n-th word in scene s that contains `needle` (case-insensitive, punctuation ignored) */
export const wt = (s: number, needle: string, n = 1, end = false): number => {
  const ws = S[String(s)].words;
  const q = norm(needle);
  let k = 0;
  for (const [a, b, w] of ws) {
    if (norm(w).includes(q)) { k++; if (k === n) return end ? b : a; }
  }
  throw new Error(`wt: "${needle}" #${n} not found in scene ${s}`);
};
/** end of that word */
export const we = (s: number, needle: string, n = 1) => wt(s, needle, n, true);
