/** Pure date/stat helpers (local time). */

export function dayKey(t: number | Date = Date.now()): string {
  const d = new Date(t)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export function addDays(t: number, n: number): number {
  const d = new Date(t)
  d.setDate(d.getDate() + n)
  return d.getTime()
}

export function startOfDay(t: number): number {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** Monday 00:00 of the week containing t. */
export function startOfWeek(t: number): number {
  const d = new Date(startOfDay(t))
  const dow = (d.getDay() + 6) % 7
  d.setDate(d.getDate() - dow)
  return d.getTime()
}

/** Seconds studied per local day. */
export function secondsByDay(sessions: { startedAt: number; activeSeconds: number }[]): Map<string, number> {
  const map = new Map<string, number>()
  for (const s of sessions) {
    const k = dayKey(s.startedAt)
    map.set(k, (map.get(k) ?? 0) + s.activeSeconds)
  }
  return map
}

/** A day counts for the streak with at least 5 minutes of real study. */
export const STREAK_MIN_SECONDS = 300

export function streak(byDay: Map<string, number>, now = Date.now()): number {
  let count = 0
  let t = now
  // today not done yet doesn't break the streak
  if ((byDay.get(dayKey(t)) ?? 0) < STREAK_MIN_SECONDS) t = addDays(t, -1)
  while ((byDay.get(dayKey(t)) ?? 0) >= STREAK_MIN_SECONDS) {
    count++
    t = addDays(t, -1)
  }
  return count
}

export function formatMinutes(seconds: number): string {
  const m = Math.round(seconds / 60)
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return `${h} h ${m % 60} min`
}

/** Longest run of study days (≥ 5 min) ever recorded. */
export function bestStreak(byDay: Map<string, number>): number {
  const days = [...byDay.entries()].filter(([, s]) => s >= STREAK_MIN_SECONDS).map(([k]) => k).sort()
  let best = 0
  let run = 0
  let prev: number | null = null
  for (const k of days) {
    const [y, m, d] = k.split('-').map(Number)
    const t = new Date(y, m - 1, d).getTime()
    run = prev !== null && dayKey(addDays(prev, 1)) === k ? run + 1 : 1
    best = Math.max(best, run)
    prev = t
  }
  return best
}

export const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 75, 100, 150, 200, 365]
export const nextMilestone = (n: number) => STREAK_MILESTONES.find((m) => m > n) ?? n + 100

export interface WeekGoal {
  daysDone: number
  daysGoal: number
  minutesDone: number
  minutesGoal: number
  /** Days left this week including today (if today isn't counted yet). */
  daysLeft: number
  status: 'done' | 'on_track' | 'tight' | 'out_of_reach'
}

/** Weekly goal: `daysGoal` days of ≥ 5 min, and `dailyMinutes × daysGoal` minutes in total. */
export function weekGoal(byDay: Map<string, number>, daysGoal: number, dailyMinutes: number, now = Date.now()): WeekGoal {
  const start = startOfWeek(now)
  const week = Array.from({ length: 7 }, (_, i) => addDays(start, i))
  const todayKey = dayKey(now)
  const daysDone = week.filter((d) => (byDay.get(dayKey(d)) ?? 0) >= STREAK_MIN_SECONDS).length
  const minutesDone = Math.round(week.reduce((a, d) => a + (byDay.get(dayKey(d)) ?? 0), 0) / 60)
  const todayIdx = week.findIndex((d) => dayKey(d) === todayKey)
  const todayDone = (byDay.get(todayKey) ?? 0) >= STREAK_MIN_SECONDS
  const daysLeft = 7 - todayIdx - (todayDone ? 1 : 0)
  const need = daysGoal - daysDone
  const minutesGoal = daysGoal * dailyMinutes
  const status: WeekGoal['status'] =
    need <= 0 ? (minutesDone >= minutesGoal ? 'done' : 'on_track') : need > daysLeft ? 'out_of_reach' : need === daysLeft ? 'tight' : 'on_track'
  return { daysDone, daysGoal, minutesDone, minutesGoal, daysLeft, status }
}
