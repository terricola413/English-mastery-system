import type { SoundSet } from '../content/pronunciation'
import { normalize, shuffle } from './answer'

/** True when the recognizer heard the target word (and not its minimal-pair partner). */
export function judgeWord(alts: string[], word: string, not?: string): { ok: boolean; heard: string } {
  const target = normalize(word)
  const avoid = not ? normalize(not) : null
  for (const a of alts) {
    const words = normalize(a).split(' ')
    if (words.includes(target) && (!avoid || !words.includes(avoid))) return { ok: true, heard: a }
  }
  return { ok: false, heard: alts[0] ?? '' }
}

export interface ListenTrial {
  play: string
  options: string[]
  answer: number
}

/** Listening trials: for minimal pairs, play one word of each pair; for classification, every item once. */
export function buildTrials(set: SoundSet, seed = Math.random()): ListenTrial[] {
  if (set.classify) {
    return shuffle(set.classify.items, seed).map((it) => ({ play: it.word, options: set.classify!.options, answer: it.answer }))
  }
  const pairs = set.pairs ?? []
  return shuffle(pairs, seed).map(([a, b], i) => {
    const pickB = ((seed * 1000 + i * 7) | 0) % 2 === 1
    return { play: pickB ? b : a, options: [a, b], answer: pickB ? 1 : 0 }
  })
}
