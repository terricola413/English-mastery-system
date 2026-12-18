import { useState } from 'react'
import type { Accent } from '../../content/types'
import { useProfile } from '../../hooks/useData'
import { speak, ttsSupported } from '../../speech/tts'
import { cx } from '../ui'

/** Plays a sentence with the device voice. Hidden when the device has no speech synthesis. */
export function SpeakButton({
  text,
  accent = 'en-US',
  rate = 1,
  label,
  className,
}: {
  text: string
  accent?: Accent
  rate?: number
  label?: string
  className?: string
}) {
  const profile = useProfile()
  const [playing, setPlaying] = useState(false)
  if (!ttsSupported()) return null
  return (
    <button
      type="button"
      aria-label={label ?? 'Escuchar'}
      onClick={async () => {
        setPlaying(true)
        try {
          await speak(text, { accent, rate: rate * (profile?.voiceRate ?? 1) })
        } finally {
          setPlaying(false)
        }
      }}
      className={cx(
        'inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-medium ring-1 transition',
        playing
          ? 'bg-accent-600 text-white ring-accent-600'
          : 'bg-white text-accent-700 ring-accent-100 hover:bg-accent-50 dark:bg-zinc-900 dark:text-accent-400 dark:ring-zinc-700',
        className,
      )}
    >
      <svg viewBox="0 0 20 20" className="h-4 w-4" fill="currentColor" aria-hidden>
        <path d="M9.4 3.2a.75.75 0 0 1 1.1.66v12.28a.75.75 0 0 1-1.2.6L5.6 14H3.25A1.25 1.25 0 0 1 2 12.75v-5.5C2 6.56 2.56 6 3.25 6H5.6l3.8-2.8ZM13.5 6.4a.75.75 0 0 1 1.06.04 5.25 5.25 0 0 1 0 7.12.75.75 0 1 1-1.1-1.02 3.75 3.75 0 0 0 0-5.08.75.75 0 0 1 .04-1.06Z" />
      </svg>
      {label}
    </button>
  )
}
