import { describe, expect, it } from 'vitest'
import { buildWeeklyReport, reportToText, type WeeklyInput } from '../src/engine/weekly'
import { addDays, dayKey, formatMinutes, startOfWeek } from '../src/engine/stats'

const W = startOfWeek(new Date(2026, 11, 14, 12).getTime()) // Monday 14 Dec 2026
const at = (day: number, h = 10) => addDays(W, day) + h * 3_600_000

function base(): WeeklyInput {
  return {
    weekStart: W, dailyMinutes: 60, weeklyDaysGoal: 5,
    sessions: [], attempts: [], errors: [], snapshots: [], cards: [], reviews: [], topics: [], content: [],
  }
}

describe('weekly report', () => {
  it('is empty when nothing happened and still gives advice', () => {
    const r = buildWeeklyReport(base())
    expect(r.empty).toBe(true)
    expect(r.recommendations.length).toBe(1)
  })

  it('aggregates time, days, accuracy, skill change, errors and compares with last week', () => {
    const i = base()
    i.sessions = [
      { startedAt: at(0), activeSeconds: 1800 },
      { startedAt: at(0, 20), activeSeconds: 600 },
      { startedAt: at(2), activeSeconds: 3600 },
      { startedAt: at(4), activeSeconds: 120 }, // under 5 min: not a study day
      { startedAt: at(-3), activeSeconds: 1200 }, // previous week
      { startedAt: at(7), activeSeconds: 999 }, // next week: ignored
    ]
    i.attempts = [
      ...Array.from({ length: 6 }, (_, k) => ({ at: at(0), skill: 'listening' as const, correct: k < 2, source: 'session' })),
      ...Array.from({ length: 4 }, () => ({ at: at(2), skill: 'grammar' as const, correct: true, source: 'session' })),
      { at: at(1), skill: 'grammar' as const, correct: false, source: 'diagnostic' },
    ]
    i.snapshots = [
      { day: dayKey(at(-2)), ratings: { listening: 30, grammar: 33 } },
      { day: dayKey(at(3)), ratings: { listening: 36, grammar: 32, vocabulary: 40 } },
    ]
    i.errors = [
      ...Array.from({ length: 4 }, () => ({ at: at(0), tag: 'third_person_s' })),
      ...Array.from({ length: 4 }, () => ({ at: at(-2), tag: 'did_plus_past' })),
    ]
    i.cards = [{ kind: 'vocab', createdAt: at(1) }, { kind: 'vocab', createdAt: at(-1) }, { kind: 'exercise', createdAt: at(1) }]
    i.reviews = [{ at: at(1), correct: true }, { at: at(1), correct: false }]
    i.content = [{ id: 'l-cafe', kind: 'listening', lastAt: at(0), lastScore: 0.5 }]
    const r = buildWeeklyReport(i)
    expect(r.totalSeconds).toBe(1800 + 600 + 3600 + 120)
    expect(r.prevTotalSeconds).toBe(1200)
    expect(r.daysStudied).toBe(2)
    expect(r.days[0].seconds).toBe(2400)
    expect(r.answers).toBe(10)
    expect(r.accuracy).toBeCloseTo(0.6)
    const L = r.skillChanges.find((c) => c.skill === 'listening')!
    expect(L.before).toBe(30)
    expect(L.after).toBe(36)
    expect(L.levelBefore).toBe('A2')
    expect(L.levelAfter).toBe('A2+')
    expect(r.skillChanges.find((c) => c.skill === 'vocabulary')!.before).toBeNull()
    expect(r.newWords).toBe(1)
    expect(r.reviews).toBe(2)
    expect(r.listened).toBe(1)
    expect(r.topErrors[0]).toMatchObject({ tag: 'third_person_s', count: 4 })
    expect(r.improvedErrors[0]).toMatchObject({ tag: 'did_plus_past', prev: 4, now: 0 })
    expect(r.recommendations.some((x) => x.includes('2 de 5 días'))).toBe(true)
    expect(r.recommendations.some((x) => x.includes('Listening'))).toBe(true)
    expect(r.recommendations.some((x) => x.includes('Present Simple'))).toBe(true)
    const txt = reportToText(r, formatMinutes)
    expect(txt).toContain('Días: 2/5')
    expect(txt).toContain('Listening: A2 → A2+')
  })
})
