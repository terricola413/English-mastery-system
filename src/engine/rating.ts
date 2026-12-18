import type { Cefr } from '../content/types'

/**
 * Per-skill ability estimate on a 0–100 scale using an Elo/Rasch-style update.
 * Only graded answers move it: correct answers on hard items raise it most,
 * wrong answers on easy items lower it most. Completing activities alone never does.
 */

export const LEVEL_DIFFICULTY: Record<Cefr, number> = {
  A1: 15,
  A2: 30,
  'A2+': 40,
  B1: 52,
  'B1+': 64,
  B2: 76,
}

export const INITIAL_RATING = 30
/** Items more than this far from the current estimate only count in the informative direction. */
export const EVIDENCE_WINDOW = 12 // learner profile says ~A2

export type LevelLabel = Cefr | 'B2+'

const BANDS: { min: number; level: LevelLabel }[] = [
  { min: 85, level: 'B2+' },
  { min: 70, level: 'B2' },
  { min: 58, level: 'B1+' },
  { min: 46, level: 'B1' },
  { min: 35, level: 'A2+' },
  { min: 22, level: 'A2' },
  { min: -Infinity, level: 'A1' },
]

export function ratingToLevel(r: number): LevelLabel {
  return BANDS.find((b) => r >= b.min)!.level
}

/** Probability of answering an item of `difficulty` correctly. */
export function expectedScore(rating: number, difficulty: number): number {
  return 1 / (1 + Math.exp(-(rating - difficulty) / 8))
}

/** Learning rate shrinks as evidence grows; diagnostics move fast. */
export function kFactor(n: number, diagnostic = false): number {
  if (diagnostic) return 14
  return Math.max(2.5, 10 / Math.sqrt(1 + n / 8))
}

export function updateRating(
  rating: number,
  n: number,
  difficulty: number,
  score: number,
  diagnostic = false,
): number {
  const k = kFactor(n, diagnostic)
  const delta = score - expectedScore(rating, difficulty)
  // An easy item answered correctly is no evidence of a higher level, and a very
  // hard item answered wrongly is no evidence of a lower one.
  if (delta > 0 && rating > difficulty + EVIDENCE_WINDOW) return rating
  if (delta < 0 && difficulty > rating + EVIDENCE_WINDOW) return rating
  const next = rating + k * delta * 2
  return Math.min(100, Math.max(0, next))
}

/** Confidence label based on number of graded answers. */
export function confidence(n: number): 'sin datos' | 'baja' | 'media' | 'alta' {
  if (n === 0) return 'sin datos'
  if (n < 15) return 'baja'
  if (n < 60) return 'media'
  return 'alta'
}

export function difficultyOf(level: Cefr): number {
  return LEVEL_DIFFICULTY[level]
}

/** Nearest CEFR level whose difficulty is closest to `target`. */
export function nearestLevel(target: number): Cefr {
  let best: Cefr = 'A2'
  let bestD = Infinity
  for (const [lvl, d] of Object.entries(LEVEL_DIFFICULTY) as [Cefr, number][]) {
    const dist = Math.abs(d - target)
    if (dist < bestD) {
      bestD = dist
      best = lvl
    }
  }
  return best
}
