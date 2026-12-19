import { planSession } from '../engine/planner'
import { db, type PlannedBlock, type SessionRow } from './db'
import { dueCards, getProfile, getSkills, recentErrorCounts } from './repo'

export async function buildPlan(minutes?: number): Promise<PlannedBlock[]> {
  const [profile, skills, due, topics, content, errors] = await Promise.all([
    getProfile(),
    getSkills(),
    dueCards(),
    db.topicProgress.toArray(),
    db.contentProgress.toArray(),
    recentErrorCounts(),
  ])
  return planSession({
    minutes: minutes ?? profile.dailyMinutes,
    ratings: skills,
    dueCount: due.length,
    topics: new Map(topics.map((t) => [t.topicId, t])),
    content: new Map(content.map((c) => [c.id, c])),
    recentErrors: errors,
    now: Date.now(),
  })
}

/** Unfinished session started today, if any (so the learner can resume). */
export async function openSessionToday(): Promise<SessionRow | undefined> {
  const start = new Date()
  start.setHours(0, 0, 0, 0)
  const rows = await db.sessions.where('startedAt').aboveOrEqual(start.getTime()).toArray()
  return rows.find((s) => !s.endedAt && !s.free)
}

export async function createSession(minutes?: number): Promise<SessionRow> {
  const existing = await openSessionToday()
  if (existing) return existing
  const profile = await getProfile()
  const blocks = await buildPlan(minutes)
  const row: SessionRow = {
    id: crypto.randomUUID?.() ?? `s-${Date.now()}`,
    startedAt: Date.now(),
    plannedMinutes: minutes ?? profile.dailyMinutes,
    blocks,
    current: 0,
    activeSeconds: 0,
  }
  await db.sessions.put(row)
  return row
}

/** One-block practice session started from the library. Does not replace the daily session. */
export async function createFreeSession(type: PlannedBlock['type'], contentId: string, minutes: number): Promise<SessionRow> {
  const row: SessionRow = {
    id: crypto.randomUUID?.() ?? `f-${Date.now()}`,
    startedAt: Date.now(),
    plannedMinutes: minutes,
    blocks: [{ type, minutes, contentId, reason: 'Elegido por ti en la Biblioteca.', status: 'pending' }],
    current: 0,
    activeSeconds: 0,
    free: true,
  }
  await db.sessions.put(row)
  return row
}

export async function completeBlock(id: string, index: number, patch: Partial<PlannedBlock>) {
  const s = await db.sessions.get(id)
  if (!s) return
  const blocks = s.blocks.map((b, i) => (i === index ? { ...b, ...patch } : b))
  const current = Math.min(blocks.length, index + 1)
  await db.sessions.update(id, {
    blocks,
    current,
    endedAt: current >= blocks.length ? Date.now() : undefined,
  })
}

export async function addActiveSeconds(id: string, seconds: number) {
  const s = await db.sessions.get(id)
  if (!s) return
  await db.sessions.update(id, { activeSeconds: Math.max(0, s.activeSeconds + seconds) })
}

export async function endSession(id: string) {
  await db.sessions.update(id, { endedAt: Date.now() })
}
