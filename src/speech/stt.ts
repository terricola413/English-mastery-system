/**
 * Speech recognition (browser). Support on iPhone is irregular (especially in
 * home-screen apps), so callers always offer keyboard dictation or typing too.
 */

interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { resultIndex: number; results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
  onaudiostart?: (() => void) | null
}

function ctor(): (new () => RecognitionLike) | undefined {
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => RecognitionLike) | undefined
}

export function sttSupported(): boolean {
  return typeof window !== 'undefined' && !!ctor()
}

export interface ListenHandle {
  /** Resolves with candidate transcripts (best first) when recognition ends. */
  result: Promise<string[]>
  /** Finish now and keep what was heard so far. */
  stop: () => void
}

let activeListens = 0
/** True while the microphone is capturing (counts as active study time). */
export const isListening = () => activeListens > 0

/**
 * Listen for one utterance. Interim results are collected so that stopping early
 * (or iOS ending the session without a "final" result) still returns what was heard.
 */
export function listenOnce(opts: { lang?: string; timeoutMs?: number; onPartial?: (t: string) => void; onAudioStart?: () => void } = {}): ListenHandle {
  const C = ctor()
  if (!C) return { result: Promise.reject(new Error('stt-unsupported')), stop: () => {} }
  // The audio session is shared on iOS: make sure no synthesized speech is playing.
  if ('speechSynthesis' in window) speechSynthesis.cancel()
  const rec = new C()
  rec.lang = opts.lang ?? 'en-US'
  rec.interimResults = true
  rec.maxAlternatives = 3
  rec.continuous = false
  let latest: string[] = []
  let settled = false
  let stop = () => {}
  const result = new Promise<string[]>((resolve, reject) => {
    const finish = () => {
      if (settled) return
      settled = true
      clearTimeout(timer)
      resolve(latest)
    }
    const timer = setTimeout(() => {
      try {
        rec.stop()
      } catch {
        /* ignore */
      }
      setTimeout(finish, 800)
    }, opts.timeoutMs ?? 12000)
    rec.onaudiostart = () => opts.onAudioStart?.()
    rec.onresult = (e) => {
      // Join all segments; keep up to 3 alternatives of the last segment
      const parts: string[] = []
      for (let i = 0; i < e.results.length; i++) parts.push(e.results[i][0]?.transcript ?? '')
      const head = parts.slice(0, -1).join(' ')
      const last = e.results[e.results.length - 1]
      const alts = Array.from(last ?? []).map((a) => `${head} ${a.transcript}`.trim())
      if (alts.length) latest = alts
      opts.onPartial?.(latest[0] ?? '')
      if (last?.isFinal && !rec.continuous) finish()
    }
    rec.onerror = (e) => {
      if (settled) return
      if (e.error === 'no-speech' || e.error === 'aborted') return finish()
      settled = true
      clearTimeout(timer)
      if (latest.length) resolve(latest)
      else reject(new Error(e.error))
    }
    rec.onend = finish
    stop = () => {
      try {
        rec.stop()
      } catch {
        /* ignore */
      }
      setTimeout(finish, 800)
    }
    try {
      rec.start()
    } catch (err) {
      settled = true
      clearTimeout(timer)
      reject(err)
    }
  })
  activeListens++
  const done = () => {
    activeListens = Math.max(0, activeListens - 1)
  }
  result.then(done, done)
  return { result, stop: () => stop() }
}

export function isIos(): boolean {
  return typeof navigator !== 'undefined' && /iPhone|iPad|iPod/.test(navigator.userAgent)
}

export function sttErrorMessage(code: string): string {
  switch (code) {
    case 'not-allowed':
      return 'Permiso de micrófono denegado. En iPhone: Ajustes → Safari → Micrófono → Permitir. Mientras tanto usa el dictado del teclado.'
    case 'service-not-allowed':
      return isIos()
        ? 'iOS no permitió el reconocimiento de voz. Activa Siri y el Dictado (Ajustes → General → Teclado → Activar dictado). Si sigue fallando en la app instalada, usa el dictado del teclado: funciona siempre.'
        : 'El navegador no permitió el reconocimiento de voz. Usa el dictado del teclado o escribe.'
    case 'network':
      return 'El reconocimiento de voz necesita conexión a internet. Usa el dictado del teclado o escribe.'
    case 'no-speech':
      return 'No se detectó voz. Toca “Grabar”, espera un segundo y habla claro y cerca del micrófono.'
    case 'audio-capture':
      return 'No se pudo usar el micrófono (¿otra app lo está usando?). Usa el dictado del teclado.'
    default:
      return 'El reconocimiento de voz falló. Usa el dictado del teclado: toca el micrófono 🎤 del teclado y habla.'
  }
}
