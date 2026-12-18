import { ERROR_TAGS } from '../content/errorTags'
import { GRAMMAR } from '../content/grammar'
import { LISTENING } from '../content/listening'
import { READING } from '../content/reading'
import type { Cefr, Skill } from '../content/types'
import type { ContentProgress, PlannedBlock, TopicProgress } from '../db/db'
import { LEVEL_DIFFICULTY } from './rating'

export interface PlannerInput {
  minutes: number
  ratings: Record<Skill, { rating: number; n: number }>
  dueCount: number
  topics: Map<string, TopicProgress>
  content: Map<string, ContentProgress>
  recentErrors: Map<string, number>
  now: number
}

const DAY = 86_400_000

/** Base split for 60 minutes, from the learner's plan. */
const BASE = { review: 10, listening: 15, lesson: 15, speaking: 10, readwrite: 10 }
const MIN_MINUTES = { review: 3, listening: 7, lesson: 9, speaking: 5, readwrite: 6 }

/** Choose a listening/reading item slightly above the current estimate (i+1). */
export function pickContent<T extends { id: string; level: Cefr }>(
  items: T[],
  rating: number,
  progress: Map<string, ContentProgress>,
  now: number,
): T {
  const target = rating + 6
  let best = items[0]
  let bestScore = Infinity
  for (const it of items) {
    const p = progress.get(it.id)
    let s = Math.abs(LEVEL_DIFFICULTY[it.level] - target)
    if (p) {
      s += p.times * 5
      if (now - p.lastAt < 2 * DAY) s += 30
      if (p.lastScore < 0.7) s -= 8 // revisit what wasn't understood
    }
    if (s < bestScore) {
      bestScore = s
      best = it
    }
  }
  return best
}

/** Choose the grammar topic: frequent recent errors first, then the next unmastered topic. */
export function pickTopic(
  grammarRating: number,
  topics: Map<string, TopicProgress>,
  recentErrors: Map<string, number>,
  now: number,
): { id: string; reason: string } {
  const byTopic = new Map<string, number>()
  for (const [tag, count] of recentErrors) {
    const t = ERROR_TAGS[tag]?.topic
    if (t) byTopic.set(t, (byTopic.get(t) ?? 0) + count)
  }
  const errorTopics = [...byTopic.entries()]
    .filter(([id, c]) => c >= 3 || (c >= 1 && !topics.get(id)?.mastered))
    .filter(([id]) => now - (topics.get(id)?.lastAt ?? 0) > 20 * 3_600_000)
    .sort((a, b) => b[1] - a[1])
  if (errorTopics.length) {
    const [id, c] = errorTopics[0]
    return { id, reason: `Refuerzo: ${c} errores recientes relacionados con este tema.` }
  }
  const next = GRAMMAR.find((t) => !topics.get(t.id)?.mastered && LEVEL_DIFFICULTY[t.level] <= grammarRating + 25)
  if (next) {
    const p = topics.get(next.id)
    return { id: next.id, reason: p ? 'Tema pendiente: aún no superaste la evaluación final (80%).' : 'Siguiente tema de tu ruta.' }
  }
  const oldest = [...GRAMMAR].sort((a, b) => (topics.get(a.id)?.lastAt ?? 0) - (topics.get(b.id)?.lastAt ?? 0))[0]
  return { id: oldest.id, reason: 'Repaso del tema dominado hace más tiempo.' }
}

export function planSession(input: PlannerInput): PlannedBlock[] {
  const { ratings: r, minutes } = input
  const measured = (s: Skill) => (r[s].n > 0 ? r[s].rating : null)
  const L = measured('listening')
  const receptive = [measured('reading'), measured('vocabulary')].filter((x): x is number => x !== null)
  const recMean = receptive.length ? receptive.reduce((a, b) => a + b, 0) / receptive.length : null

  // Weights from weaknesses
  const w = { ...BASE }
  if (L !== null && recMean !== null && L < recMean) w.listening *= 1 + Math.min(0.5, (recMean - L) / 25)
  else w.listening *= 1.1 // listening is a declared priority
  const reviewNeed = Math.min(BASE.review * 1.5, Math.max(MIN_MINUTES.review, input.dueCount * 0.4))
  w.review = input.dueCount > 0 ? reviewNeed : 0

  const readOrWrite: 'reading' | 'writing' =
    (measured('writing') ?? 100) + 4 < (measured('reading') ?? 100) ? 'writing' : 'reading'

  // Priority order when time is short
  const order: (keyof typeof BASE)[] = ['review', 'listening', 'lesson', 'speaking', 'readwrite']
  const totalW = order.reduce((a, k) => a + w[k], 0)
  const blocks: PlannedBlock[] = []
  let used = 0
  for (const k of order) {
    if (w[k] <= 0) continue
    const share = Math.round((w[k] / totalW) * minutes)
    const mins = Math.max(MIN_MINUTES[k], share)
    if (used + MIN_MINUTES[k] > minutes && blocks.length >= 2) continue
    used += mins
    blocks.push(makeBlock(k, mins, input, readOrWrite))
  }
  return blocks
}

function makeBlock(
  k: keyof typeof BASE,
  minutes: number,
  input: PlannerInput,
  readOrWrite: 'reading' | 'writing',
): PlannedBlock {
  const { ratings: r, now } = input
  switch (k) {
    case 'review':
      return { type: 'review', minutes, status: 'pending', reason: `${input.dueCount} elementos programados para hoy por repetición espaciada.` }
    case 'listening': {
      const item = pickContent(LISTENING, r.listening.rating, input.content, now)
      const p = input.content.get(item.id)
      return {
        type: 'listening', minutes, contentId: item.id, status: 'pending',
        reason: p && p.lastScore < 0.7 ? 'Repites este audio: la última vez entendiste menos del 70%.' : 'Audio un poco por encima de tu nivel de listening (i+1).',
      }
    }
    case 'lesson': {
      const t = pickTopic(r.grammar.rating, input.topics, input.recentErrors, now)
      return { type: 'lesson', minutes, contentId: t.id, status: 'pending', reason: t.reason }
    }
    case 'speaking': {
      const t = pickTopic(r.grammar.rating, input.topics, input.recentErrors, now)
      return { type: 'speaking', minutes, contentId: t.id, status: 'pending', reason: 'Shadowing y frases para decir sin traducir palabra por palabra.' }
    }
    case 'readwrite':
      if (readOrWrite === 'writing') {
        const t = pickTopic(r.grammar.rating, input.topics, input.recentErrors, now)
        return { type: 'writing', minutes, contentId: t.id, status: 'pending', reason: 'Tu escritura está por debajo de tu lectura: construcción de oraciones.' }
      }
      {
        const item = pickContent(READING, r.reading.rating, input.content, now)
        return { type: 'reading', minutes, contentId: item.id, status: 'pending', reason: 'Lectura graduada cerca de tu nivel.' }
      }
  }
}
