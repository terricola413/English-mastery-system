import { useCallback, useEffect, useRef, useState } from 'react'
import { db, type SessionRow } from '../db/db'
import { addActiveSeconds } from '../db/sessions'
import { idleThresholdSeconds, useActiveSeconds, useProfile } from './useData'

/**
 * Active-attention timer for study outside the daily session (Repasar, exams).
 * The time is stored as a small "free" session so it counts toward daily minutes,
 * the streak and the weekly report. The row is only created once real time accrues.
 */
export function useStudyTimer(kind: NonNullable<SessionRow['kind']>, running: boolean) {
  const profile = useProfile()
  const sessionId = useRef<string | null>(null)
  const pending = useRef(0)
  const [seconds, setSeconds] = useState(0)

  const flush = useCallback(async () => {
    const s = pending.current
    pending.current = 0
    if (s === 0) return
    if (!sessionId.current) {
      if (s < 0) return
      const now = Date.now()
      const row: SessionRow = {
        id: crypto.randomUUID?.() ?? `${kind}-${now}`,
        startedAt: now - s * 1000,
        endedAt: now,
        plannedMinutes: 0,
        blocks: [],
        current: 0,
        activeSeconds: 0,
        free: true,
        kind,
      }
      sessionId.current = row.id
      await db.sessions.put(row)
    }
    await addActiveSeconds(sessionId.current, s)
    await db.sessions.update(sessionId.current, { endedAt: Date.now() })
  }, [kind])

  const onTick = useCallback(
    (s: number) => {
      pending.current += s
      setSeconds((v) => Math.max(0, v + s))
      if (Math.abs(pending.current) >= 10) void flush()
    },
    [flush],
  )
  const { idle } = useActiveSeconds(running, onTick, idleThresholdSeconds(profile?.phase ?? 1))

  useEffect(() => {
    if (!running) void flush()
  }, [running, flush])
  useEffect(() => () => void flush(), [flush])

  return { idle, seconds, threshold: idleThresholdSeconds(profile?.phase ?? 1) }
}
