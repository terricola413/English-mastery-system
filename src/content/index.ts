import { DIAGNOSTIC_WRITING } from './diagnostic'
import { GRAMMAR } from './grammar'
import type { Exercise, GrammarTopic } from './types'

export const EXERCISE_BY_ID = new Map<string, { ex: Exercise; topic?: GrammarTopic }>()
for (const t of GRAMMAR) {
  for (const ex of [...t.comprehension, ...t.practice, ...t.check]) EXERCISE_BY_ID.set(ex.id, { ex, topic: t })
}
for (const ex of DIAGNOSTIC_WRITING) EXERCISE_BY_ID.set(ex.id, { ex })

export * from './types'
