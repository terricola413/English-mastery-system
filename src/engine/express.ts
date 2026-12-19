import { PHRASE_PACKS, type Phrase } from '../content/phrasebook'
import type { Exercise } from '../content/types'
import type { ErrorRow } from '../db/db'
import { shuffle } from './answer'
import { groupMistakes, practiceFor } from './mistakes'

export const EXPRESS_SECONDS = 300
export const EXPRESS_REVIEWS = 8

const ALL_PHRASES = PHRASE_PACKS.flatMap((p) => p.phrases.map((ph) => ({ packId: p.id, phrase: ph })))
export const phraseCardKey = (packId: string, p: Phrase) => `${packId}:${p.en}`

function hash(s: string) {
  let h = 0
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return h
}

/** Phrase of the day: stable for the day, skipping phrases already in the review deck. */
export function phraseOfDay(day: string, inDeck: Set<string>): { packId: string; phrase: Phrase } {
  const pool = ALL_PHRASES.filter((x) => !inDeck.has(phraseCardKey(x.packId, x.phrase)))
  const list = pool.length ? pool : ALL_PHRASES
  return list[hash(day) % list.length]
}

/** Two quick exercises: from your most frequent recent error type when possible, otherwise from topics you studied. */
export function expressExercises(errors: ErrorRow[], bank: Exercise[], studiedTopicExercises: Exercise[], seed = Math.random(), n = 2): { exercises: Exercise[]; tag?: string } {
  const failed = new Set(errors.map((e) => e.itemId))
  for (const g of groupMistakes(errors)) {
    if (g.recent === 0) break
    const set = practiceFor(g.tag, bank, failed, seed, n)
    if (set.length >= n) return { exercises: set, tag: g.tag }
  }
  const pool = studiedTopicExercises.length ? studiedTopicExercises : bank.filter((e) => e.level === 'A2')
  return { exercises: shuffle(pool, seed).slice(0, n) }
}
