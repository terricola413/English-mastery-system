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
