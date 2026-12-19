import { ERROR_TAGS } from '../content/errorTags'
import type { Exercise } from '../content/types'
import type { ErrorRow } from '../db/db'
import { shuffle } from './answer'

const DAY = 86_400_000
export const PRACTICE_SIZE = 6

export interface MistakeGroup {
  tag: string
  label: string
  topic?: string
  total: number
  /** Errors in the last 14 days and in the 14 days before. */
  recent: number
  before: number
  lastAt: number
  examples: { given: string; expected: string; at: number }[]
}

/** Groups the error log by type, most frequent recently first. */
export function groupMistakes(errors: ErrorRow[], now = Date.now()): MistakeGroup[] {
  const by = new Map<string, ErrorRow[]>()
  for (const e of errors) by.set(e.tag, [...(by.get(e.tag) ?? []), e])
  return [...by.entries()]
    .map(([tag, rows]) => {
      const sorted = [...rows].sort((a, b) => b.at - a.at)
      const seen = new Set<string>()
      const examples = sorted
        .filter((r) => r.expected && !seen.has(r.itemId) && seen.add(r.itemId))
        .slice(0, 3)
        .map((r) => ({ given: r.given, expected: r.expected, at: r.at }))
      return {
        tag,
        label: ERROR_TAGS[tag]?.label ?? tag,
        topic: ERROR_TAGS[tag]?.topic,
        total: rows.length,
        recent: rows.filter((r) => r.at >= now - 14 * DAY).length,
        before: rows.filter((r) => r.at < now - 14 * DAY && r.at >= now - 28 * DAY).length,
        lastAt: sorted[0].at,
        examples,
      }
    })
    .sort((a, b) => b.recent - a.recent || b.total - a.total || b.lastAt - a.lastAt)
}

/** Practice set for one error type: items you failed first, then other items with the same tag. */
export function practiceFor(tag: string, bank: Exercise[], failedIds: Set<string>, seed = Math.random(), size = PRACTICE_SIZE): Exercise[] {
  const pool = bank.filter((e) => e.tag === tag)
  const failed = shuffle(pool.filter((e) => failedIds.has(e.id)), seed)
  const rest = shuffle(pool.filter((e) => !failedIds.has(e.id)), seed + 0.5)
  return [...failed, ...rest].slice(0, size)
}

export type MistakeTrend = 'new' | 'better' | 'worse' | 'same' | 'quiet'
export function trendOf(g: MistakeGroup): MistakeTrend {
  if (g.recent === 0) return 'quiet'
  if (g.before === 0) return 'new'
  if (g.recent < g.before) return 'better'
  if (g.recent > g.before) return 'worse'
  return 'same'
}
