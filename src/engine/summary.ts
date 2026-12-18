import type { Skill } from '../content/types'
import { ratingToLevel, type LevelLabel } from './rating'

const CORE: Skill[] = ['listening', 'reading', 'vocabulary', 'grammar', 'writing']

/** Overall level = mean of measured core skills (self-assessed skills excluded). */
export function overallLevel(skills: Record<Skill, { rating: number; n: number; selfAssessed?: boolean }>): { rating: number; level: LevelLabel } | null {
  const vals = CORE.filter((s) => skills[s].n > 0 && !skills[s].selfAssessed).map((s) => skills[s].rating)
  if (!vals.length) return null
  const rating = vals.reduce((a, b) => a + b, 0) / vals.length
  return { rating, level: ratingToLevel(rating) }
}
