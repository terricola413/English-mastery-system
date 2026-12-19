import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { db } from '../db/db'
import { getSkills } from '../db/repo'
import { isListening } from '../speech/stt'
import { isRecordingOrPlaying } from '../speech/recorder'

export function useProfile() {
  return useLiveQuery(() => db.profile.get('me'), [])
}

export function useSkills() {
  return useLiveQuery(() => getSkills(), [])
}

export function useOnline() {
  const [online, setOnline] = useState(typeof navigator === 'undefined' ? true : navigator.onLine)
  useEffect(() => {
    const on = () => setOnline(true)
    const off = () => setOnline(false)
    window.addEventListener('online', on)
    window.addEventListener('offline', off)
    return () => {
      window.removeEventListener('online', on)
      window.removeEventListener('offline', off)
    }
  }, [])
  return online
}

/** Seconds without interaction after which the study timer pauses: 1 min in phases 1–2, 2 min from phase 3 (harder content needs longer thinking). */
export function idleThresholdSeconds(phase: number): number {
  return phase <= 2 ? 60 : 120
}

const ACTIVITY_EVENTS = ['pointerdown', 'touchstart', 'keydown', 'input', 'scroll', 'wheel'] as const

/**
 * Active-attention timer. Counts a second only while the page is visible and the learner is active.
 * Playing audio or recording with the microphone counts as activity. After `idleSeconds` without
 * activity the timer pauses and the idle stretch is taken back (negative tick); any interaction resumes it.
 */
export function useActiveSeconds(running: boolean, onTick: (s: number) => void, idleSeconds = 60): { idle: boolean } {
  const [idle, setIdle] = useState(false)
  const idleRef = useRef(false)
  const last = useRef(Date.now())
  const sinceActivity = useRef(0)
  useEffect(() => {
    if (!running) return
    last.current = Date.now()
    sinceActivity.current = 0
    const onActivity = () => {
      last.current = Date.now()
      sinceActivity.current = 0
      if (idleRef.current) {
        idleRef.current = false
        setIdle(false)
      }
    }
    for (const e of ACTIVITY_EVENTS) window.addEventListener(e, onActivity, { capture: true, passive: true })
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      const media = (typeof speechSynthesis !== 'undefined' && speechSynthesis.speaking) || isListening() || isRecordingOrPlaying()
      if (media) onActivity()
      if (idleRef.current) return
      if (Date.now() - last.current >= idleSeconds * 1000) {
        idleRef.current = true
        setIdle(true)
        // The seconds since the last interaction were not real attention: take them back.
        if (sinceActivity.current > 0) onTick(-sinceActivity.current)
        sinceActivity.current = 0
        return
      }
      sinceActivity.current++
      onTick(1)
    }, 1000)
    return () => {
      clearInterval(id)
      for (const e of ACTIVITY_EVENTS) window.removeEventListener(e, onActivity, { capture: true })
    }
  }, [running, onTick, idleSeconds])
  return { idle }
}
