import type { VocabItem } from '../content/types'
import { LEVEL_DIFFICULTY } from './rating'

/**
 * Choose new vocabulary to introduce: not yet in the learner's cards, at or slightly
 * above the current vocabulary level (i+1), easier levels first, interleaving topics.
 */
export function pickNewWords(vocab: VocabItem[], known: Set<string>, rating: number, n: number, exclude: string[] = []): VocabItem[] {
  const pool = vocab
    .filter((v) => !known.has(v.id) && !exclude.includes(v.id) && LEVEL_DIFFICULTY[v.level] <= rating + 14)
    .sort((a, b) => LEVEL_DIFFICULTY[a.level] - LEVEL_DIFFICULTY[b.level])
  const out: VocabItem[] = []
  const usedTopics = new Set<string>()
  for (const v of pool) {
    if (out.length >= n) break
    if (!usedTopics.has(v.topic)) {
      out.push(v)
      usedTopics.add(v.topic)
    }
  }
  for (const v of pool) {
    if (out.length >= n) break
    if (!out.includes(v)) out.push(v)
  }
  return out
}
