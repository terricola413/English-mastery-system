import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { db } from '../db/db'
import { getSkills } from '../db/repo'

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

/** Counts seconds only while the page is visible (real study time). */
export function useActiveSeconds(running: boolean, onTick: (s: number) => void) {
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') onTick(1)
    }, 1000)
    return () => clearInterval(id)
  }, [running, onTick])
}
