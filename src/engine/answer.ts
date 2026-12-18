/** Answer normalization and checking for typed / spoken answers. */

const NUMBERS: Record<string, string> = {
  '1': 'one', '2': 'two', '3': 'three', '4': 'four', '5': 'five', '6': 'six',
  '7': 'seven', '8': 'eight', '9': 'nine', '10': 'ten', '11': 'eleven', '12': 'twelve',
}

const CONTRACTIONS: [RegExp, string][] = [
  [/\bwon't\b/g, 'will not'],
  [/\bcan't\b/g, 'can not'],
  [/\bcannot\b/g, 'can not'],
  [/\bain't\b/g, 'is not'],
  [/\b(\w+)n't\b/g, '$1 not'],
  [/\bi'm\b/g, 'i am'],
  [/\b(you|we|they)'re\b/g, '$1 are'],
  [/\b(he|she|it|that|what|there|where|who|here)'s\b/g, '$1 is'],
  [/\b(\w+)'ll\b/g, '$1 will'],
  [/\b(\w+)'ve\b/g, '$1 have'],
  [/\b(i|you|he|she|we|they)'d\b/g, '$1 would'],
]

export function normalize(text: string): string {
  let t = text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[’‘`´]/g, "'")
  for (const [re, rep] of CONTRACTIONS) t = t.replace(re, rep)
  t = t
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/\b(\d+)\b/g, (m) => NUMBERS[m] ?? m)
    .replace(/\s+/g, ' ')
    .trim()
  return t
}

export function levenshtein(a: string, b: string): number {
  const m = a.length
  const n = b.length
  if (!m) return n
  if (!n) return m
  let prev = Array.from({ length: n + 1 }, (_, j) => j)
  for (let i = 1; i <= m; i++) {
    const cur = [i]
    for (let j = 1; j <= n; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1))
    }
    prev = cur
  }
  return prev[n]
}

export interface CheckResult {
  correct: boolean
  /** Accepted with a small spelling slip (only when lenient). */
  typo: boolean
  expected: string
}

/**
 * Exact match after normalization. With `lenient`, one-character slips on
 * longer answers are accepted as typos (used for vocabulary recall, never
 * for grammar forms where the slip *is* the error, e.g. "watchs").
 */
export function checkAnswer(given: string, accepted: string[], lenient = false): CheckResult {
  const g = normalize(given)
  const norm = accepted.map(normalize)
  if (norm.includes(g)) return { correct: true, typo: false, expected: accepted[0] }
  if (lenient && g.length >= 5) {
    for (let i = 0; i < norm.length; i++) {
      if (levenshtein(g, norm[i]) === 1) return { correct: true, typo: true, expected: accepted[i] }
    }
  }
  return { correct: false, typo: false, expected: accepted[0] }
}

/** Word-level match between a spoken transcript and a target sentence (0–1), plus per-word hits. */
export function speechMatch(transcript: string, target: string): { score: number; words: { w: string; ok: boolean }[] } {
  const said = normalize(transcript).split(' ').filter(Boolean)
  const tgt = normalize(target).split(' ').filter(Boolean)
  const m = tgt.length
  const n = said.length
  const dp: number[][] = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0))
  for (let i = m - 1; i >= 0; i--)
    for (let j = n - 1; j >= 0; j--)
      dp[i][j] = tgt[i] === said[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1])
  const ok = new Array<boolean>(m).fill(false)
  let i = 0
  let j = 0
  while (i < m && j < n) {
    if (tgt[i] === said[j]) {
      ok[i] = true
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++
    else j++
  }
  const hits = ok.filter(Boolean).length
  return { score: m ? hits / m : 0, words: tgt.map((w, k) => ({ w, ok: ok[k] })) }
}

export function shuffle<T>(arr: T[], seed = Math.random()): T[] {
  const a = [...arr]
  let s = Math.floor(seed * 2 ** 31) || 1
  for (let i = a.length - 1; i > 0; i--) {
    s = (s * 1103515245 + 12345) % 2 ** 31
    const j = s % (i + 1)
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}
