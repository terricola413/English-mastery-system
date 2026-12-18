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

/** macOS/iOS novelty and very low-quality voices that sound robotic. */
const NOVELTY = /\b(albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|ralph|fred|junior|kathy|grandma|grandpa|rocko|shelley|flo|eddy|reed|sandy)\b/i

/** Natural-sounding voices commonly installed on Apple, Google and Microsoft devices. */
const GOOD = /(ava|samantha|allison|susan|zoe|evan|nathan|tom|joelle|noelle|daniel|kate|serena|arthur|martha|oliver|karen|lee|matilda|rishi|veena|google|natural|neural|aria|jenny|guy|libby|sonia|ryan|natasha|william)/i

/** Higher score = better sounding. */
export function voiceScore(v: SpeechSynthesisVoice): number {
  let s = 0
  if (NOVELTY.test(v.name)) s -= 100
  if (/premium/i.test(v.name)) s += 40
  if (/enhanced|natural|neural/i.test(v.name)) s += 30
  if (GOOD.test(v.name)) s += 15
  if (/compact|eloquence/i.test(v.name)) s -= 10
  if (v.localService) s += 2
  return s
}

/** English voices without novelty voices, best first. */
export function usableVoices(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  return englishVoices(voices)
    .filter((v) => !NOVELTY.test(v.name))
    .sort((a, b) => voiceScore(b) - voiceScore(a))
}

/** Voices the learner picked in Settings, by accent (voice name). */
let preferred: Partial<Record<Accent, string>> = {}
export function setPreferredVoices(p: Partial<Record<Accent, string>> | undefined) {
  preferred = p ?? {}
}

export function voicesForAccent(voices: SpeechSynthesisVoice[], accent: Accent) {
  const norm = (l: string) => l.replace('_', '-').toLowerCase()
  return usableVoices(voices).filter((v) => norm(v.lang) === accent.toLowerCase())
}

/** Best voice for an accent; falls back to the best English voice. Two speakers get different voices when possible. */
export function pickVoice(voices: SpeechSynthesisVoice[], accent: Accent, avoid?: string): SpeechSynthesisVoice | undefined {
  const chosen = preferred[accent] && voices.find((v) => v.name === preferred[accent])
  if (chosen && chosen.name !== avoid) return chosen
  const same = voicesForAccent(voices, accent)
  const pool = same.length ? same : usableVoices(voices)
  return pool.find((v) => v.name !== avoid) ?? pool[0]
}

export function hasAccent(voices: SpeechSynthesisVoice[], accent: Accent) {
  return voicesForAccent(voices, accent).length > 0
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
