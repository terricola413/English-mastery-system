/**
 * Spaced repetition scheduler (SM-2 family, Anki-style learning steps).
 * Grades: 0 = Again (olvidé), 1 = Hard (difícil), 2 = Good (bien), 3 = Easy (fácil).
 */

export type Grade = 0 | 1 | 2 | 3
export type SrsPhase = 'new' | 'learning' | 'review' | 'relearning'

export interface SrsState {
  phase: SrsPhase
  due: number
  /** Interval in days (0 while learning). */
  interval: number
  ease: number
  reps: number
  lapses: number
  step: number
  lastReviewed?: number
}

export const MIN = 60_000
export const DAY = 86_400_000
export const LEARNING_STEPS_MIN = [1, 10]
export const RELEARNING_STEPS_MIN = [10]
export const MAX_INTERVAL = 365
export const MATURE_INTERVAL = 21

export function newSrs(now: number): SrsState {
  return { phase: 'new', due: now, interval: 0, ease: 2.5, reps: 0, lapses: 0, step: 0 }
}

/** Reviews become due at 03:00 local time of the target day, so a whole day's cards are ready each morning. */
export function dueAfterDays(now: number, days: number): number {
  const d = new Date(now)
  d.setHours(3, 0, 0, 0)
  d.setDate(d.getDate() + days)
  return d.getTime()
}

export function schedule(s: SrsState, grade: Grade, now: number): SrsState {
  const next: SrsState = { ...s, reps: s.reps + 1, lastReviewed: now }

  if (s.phase === 'new' || s.phase === 'learning' || s.phase === 'relearning') {
    const steps = s.phase === 'relearning' ? RELEARNING_STEPS_MIN : LEARNING_STEPS_MIN
    const graduate = (days: number) => {
      next.phase = 'review'
      next.step = 0
      next.interval = Math.min(MAX_INTERVAL, days)
      next.due = dueAfterDays(now, next.interval)
    }
    switch (grade) {
      case 0:
        next.phase = s.phase === 'relearning' ? 'relearning' : 'learning'
        next.step = 0
        next.due = now + steps[0] * MIN
        break
      case 1:
        next.phase = s.phase === 'relearning' ? 'relearning' : 'learning'
        next.due = now + (steps[s.step] ?? steps[steps.length - 1]) * MIN
        break
      case 2: {
        // A new card answered correctly skips the 1-minute step
        const stepIdx = s.phase === 'new' ? 1 : s.step + 1
        if (stepIdx >= steps.length) graduate(s.phase === 'relearning' ? Math.max(1, s.interval) : 1)
        else {
          next.phase = s.phase === 'relearning' ? 'relearning' : 'learning'
          next.step = stepIdx
          next.due = now + steps[stepIdx] * MIN
        }
        break
      }
      case 3:
        graduate(s.phase === 'relearning' ? Math.max(2, s.interval + 1) : 4)
        next.ease = s.ease + 0.15
        break
    }
    return next
  }

  // Review phase
  switch (grade) {
    case 0:
      next.lapses = s.lapses + 1
      next.ease = Math.max(1.3, s.ease - 0.2)
      next.interval = Math.max(1, Math.round(s.interval * 0.5))
      next.phase = 'relearning'
      next.step = 0
      next.due = now + RELEARNING_STEPS_MIN[0] * MIN
      return next
    case 1:
      next.ease = Math.max(1.3, s.ease - 0.15)
      next.interval = Math.min(MAX_INTERVAL, Math.max(s.interval + 1, Math.round(s.interval * 1.2)))
      break
    case 2:
      next.interval = Math.min(MAX_INTERVAL, Math.max(s.interval + 1, Math.round(s.interval * s.ease)))
      break
    case 3:
      next.ease = s.ease + 0.15
      next.interval = Math.min(MAX_INTERVAL, Math.max(s.interval + 2, Math.round(s.interval * s.ease * 1.3)))
      break
  }
  next.due = dueAfterDays(now, next.interval)
  return next
}

/**
 * Active recall → grade. The learner typed the answer, so the grade comes from
 * correctness and speed; "Easy" is only granted when the learner claims it.
 */
export function gradeFromRecall(correct: boolean, ms: number, opts: { typo?: boolean; claimedEasy?: boolean } = {}): Grade {
  if (!correct) return 0
  if (opts.typo || ms > 20_000) return 1
  if (opts.claimedEasy) return 3
  return 2
}

export type CardStatus = 'new' | 'learning' | 'due' | 'known' | 'mature'

export function cardStatus(s: SrsState, now: number): CardStatus {
  if (s.phase === 'new') return 'new'
  if (s.due <= now) return 'due'
  if (s.phase === 'learning' || s.phase === 'relearning') return 'learning'
  if (s.interval >= MATURE_INTERVAL) return 'mature'
  return 'known'
}

export const GRADE_LABEL: Record<Grade, string> = { 0: 'Otra vez', 1: 'Difícil', 2: 'Bien', 3: 'Fácil' }

export function describeInterval(s: SrsState, now: number): string {
  const ms = s.due - now
  if (ms < 60 * MIN) return `${Math.max(1, Math.round(ms / MIN))} min`
  const days = Math.round(ms / DAY)
  if (days <= 1) return 'mañana'
  if (days < 30) return `${days} días`
  return `${Math.round(days / 30)} meses`
}
