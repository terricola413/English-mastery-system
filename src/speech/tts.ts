import type { Accent } from '../content/types'

/** Text-to-speech using the device's own voices (free, works offline for installed voices). */

export function ttsSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

let cache: SpeechSynthesisVoice[] = []

export function getVoices(): Promise<SpeechSynthesisVoice[]> {
  if (!ttsSupported()) return Promise.resolve([])
  const now = speechSynthesis.getVoices()
  if (now.length) {
    cache = now
    return Promise.resolve(now)
  }
  return new Promise((resolve) => {
    const done = () => {
      cache = speechSynthesis.getVoices()
      resolve(cache)
    }
    speechSynthesis.addEventListener('voiceschanged', done, { once: true })
    setTimeout(done, 1500)
  })
}

export function englishVoices(voices: SpeechSynthesisVoice[]) {
  return voices.filter((v) => v.lang.replace('_', '-').toLowerCase().startsWith('en'))
}

/** Best voice for an accent; falls back to any English voice. Two speakers get different voices when possible. */
export function pickVoice(voices: SpeechSynthesisVoice[], accent: Accent, avoid?: string): SpeechSynthesisVoice | undefined {
  const en = englishVoices(voices)
  const norm = (l: string) => l.replace('_', '-').toLowerCase()
  const same = en.filter((v) => norm(v.lang) === accent.toLowerCase())
  const pool = same.length ? same : en
  const preferred = pool.filter((v) => v.name !== avoid)
  const list = preferred.length ? preferred : pool
  // Prefer higher-quality local voices when the platform labels them
  return list.find((v) => /enhanced|premium|natural/i.test(v.name)) ?? list.find((v) => v.localService) ?? list[0]
}

export function hasAccent(voices: SpeechSynthesisVoice[], accent: Accent) {
  return englishVoices(voices).some((v) => v.lang.replace('_', '-').toLowerCase() === accent.toLowerCase())
}

export interface SpeakOpts {
  accent?: Accent
  rate?: number
  voice?: SpeechSynthesisVoice
}

/** Speak and resolve when finished (with a timeout fallback for platforms that drop `onend`). */
export async function speak(text: string, opts: SpeakOpts = {}): Promise<void> {
  if (!ttsSupported()) throw new Error('tts-unsupported')
  const voices = cache.length ? cache : await getVoices()
  speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  const voice = opts.voice ?? pickVoice(voices, opts.accent ?? 'en-US')
  if (voice) u.voice = voice
  u.lang = voice?.lang ?? opts.accent ?? 'en-US'
  u.rate = Math.min(1.6, Math.max(0.5, opts.rate ?? 1))
  return new Promise((resolve) => {
    const words = text.split(/\s+/).length
    const maxMs = (words / (2.6 * u.rate)) * 1000 + 2500
    const timer = setTimeout(resolve, maxMs)
    const finish = () => {
      clearTimeout(timer)
      resolve()
    }
    u.onend = finish
    u.onerror = finish
    speechSynthesis.speak(u)
  })
}

export function stopSpeaking() {
  if (ttsSupported()) speechSynthesis.cancel()
}

/** Speak a dialogue line by line with one voice per speaker. Returns a cancel function. */
export function speakDialogue(
  lines: { speaker: string; text: string }[],
  speakers: Record<string, Accent>,
  rate: number,
  onLine?: (i: number) => void,
): { done: Promise<void>; cancel: () => void } {
  let cancelled = false
  const done = (async () => {
    const voices = await getVoices()
    const assigned = new Map<string, SpeechSynthesisVoice | undefined>()
    for (const [name, accent] of Object.entries(speakers)) {
      const used = [...assigned.values()][0]?.name
      assigned.set(name, pickVoice(voices, accent, used))
    }
    for (let i = 0; i < lines.length; i++) {
      if (cancelled) return
      onLine?.(i)
      const l = lines[i]
      await speak(l.text, { voice: assigned.get(l.speaker), accent: speakers[l.speaker], rate })
      await new Promise((r) => setTimeout(r, 250))
    }
    onLine?.(-1)
  })()
  return {
    done,
    cancel: () => {
      cancelled = true
      stopSpeaking()
    },
  }
}
