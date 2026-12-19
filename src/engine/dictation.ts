import type { ListeningItem } from '../content/types'
import { levenshtein, normalize } from './answer'

export const DICTATION_LINES = 6
export const dictationId = (listeningId: string) => `dict-${listeningId}`

const wordCount = (t: string) => t.trim().split(/\s+/).filter(Boolean).length

/** Picks up to `n` lines that work as dictation (4–16 words), spread across the dialogue. */
export function dictationLines(item: ListeningItem, n = DICTATION_LINES): number[] {
  const ok = item.lines.map((l, i) => ({ i, w: wordCount(l.text) })).filter((x) => x.w >= 4 && x.w <= 16)
  const pool = ok.length >= n ? ok : item.lines.map((l, i) => ({ i, w: wordCount(l.text) })).filter((x) => x.w >= 2)
  if (pool.length <= n) return pool.map((x) => x.i)
  const step = pool.length / n
  return Array.from({ length: n }, (_, k) => pool[Math.floor(k * step + step / 2)].i)
}

export type WordStatus = 'ok' | 'typo' | 'missing'
export interface DictationResult {
  /** Target sentence, word by word as written, with its status. */
  words: { w: string; status: WordStatus }[]
  /** Share of target words heard correctly (typos count as heard). */
  score: number
  /** Words typed that are not in the sentence. */
  extra: string[]
}

const tokens = (s: string) => normalize(s).split(' ').filter(Boolean)
const same = (a: string, b: string) => a === b
const close = (a: string, b: string) => a.length >= 4 && b.length >= 3 && levenshtein(a, b) <= (a.length >= 7 ? 2 : 1)

/** Compares a dictation with the target sentence (word order matters; contractions and numbers are normalized). */
export function checkDictation(target: string, given: string): DictationResult {
  const orig = target.trim().split(/\s+/).filter(Boolean)
  // Each original word may expand to several tokens (I'm → i am).
  const tt: { tok: string; owner: number }[] = []
  orig.forEach((w, k) => tokens(w).forEach((tok) => tt.push({ tok, owner: k })))
  const gt = tokens(given)
  const n = tt.length
  const m = gt.length
  // LCS where an exact match is worth 2 and a near miss (spelling) 1.
  const dp: number[][] = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0))
  for (let i = n - 1; i >= 0; i--)
    for (let j = m - 1; j >= 0; j--) {
      const s = same(tt[i].tok, gt[j]) ? 2 : close(tt[i].tok, gt[j]) ? 1 : 0
      dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1], s ? dp[i + 1][j + 1] + s : 0)
    }
  const tokStatus: WordStatus[] = new Array(n).fill('missing')
  const used = new Array(m).fill(false)
  let i = 0
  let j = 0
  while (i < n && j < m) {
    const s = same(tt[i].tok, gt[j]) ? 2 : close(tt[i].tok, gt[j]) ? 1 : 0
    if (s && dp[i][j] === dp[i + 1][j + 1] + s) {
      tokStatus[i] = s === 2 ? 'ok' : 'typo'
      used[j] = true
      i++
      j++
    } else if (dp[i + 1][j] >= dp[i][j + 1]) i++
    else j++
  }
  const words = orig.map((w, k) => {
    const st = tt.map((t, idx) => (t.owner === k ? tokStatus[idx] : null)).filter((x): x is WordStatus => x !== null)
    // Punctuation-only "words" (e.g. "—") count as ok.
    const status: WordStatus = !st.length ? 'ok' : st.includes('missing') ? 'missing' : st.includes('typo') ? 'typo' : 'ok'
    return { w, status }
  })
  const counted = words.filter((_, k) => tt.some((t) => t.owner === k))
  const score = counted.length ? counted.filter((x) => x.status !== 'missing').length / counted.length : 0
  return { words, score, extra: gt.filter((_, k) => !used[k]) }
}
