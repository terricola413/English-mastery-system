/** Speech recognition (browser). Not available everywhere; callers must offer typing as an alternative. */

interface RecognitionLike {
  lang: string
  interimResults: boolean
  maxAlternatives: number
  continuous: boolean
  start(): void
  stop(): void
  abort(): void
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string; confidence: number }>> }) => void) | null
  onerror: ((e: { error: string }) => void) | null
  onend: (() => void) | null
}

function ctor(): (new () => RecognitionLike) | undefined {
  const w = window as unknown as Record<string, unknown>
  return (w.SpeechRecognition ?? w.webkitSpeechRecognition) as (new () => RecognitionLike) | undefined
}

export function sttSupported(): boolean {
  return typeof window !== 'undefined' && !!ctor()
}

export interface ListenHandle {
  result: Promise<string[]>
  stop: () => void
}

/** Listen for one utterance. Resolves with candidate transcripts (best first). */
export function listenOnce(lang = 'en-US', timeoutMs = 9000): ListenHandle {
  const C = ctor()
  if (!C) return { result: Promise.reject(new Error('stt-unsupported')), stop: () => {} }
  const rec = new C()
  rec.lang = lang
  rec.interimResults = false
  rec.maxAlternatives = 3
  rec.continuous = false
  let settled = false
  const result = new Promise<string[]>((resolve, reject) => {
    const timer = setTimeout(() => rec.stop(), timeoutMs)
    rec.onresult = (e) => {
      const alts = Array.from(e.results[0] ?? []).map((a) => a.transcript)
      settled = true
      clearTimeout(timer)
      resolve(alts)
    }
    rec.onerror = (e) => {
      clearTimeout(timer)
      if (!settled) {
        settled = true
        reject(new Error(e.error))
      }
    }
    rec.onend = () => {
      clearTimeout(timer)
      if (!settled) {
        settled = true
        resolve([])
      }
    }
    try {
      rec.start()
    } catch (err) {
      reject(err)
    }
  })
  return { result, stop: () => rec.stop() }
}

export function sttErrorMessage(code: string): string {
  switch (code) {
    case 'not-allowed':
    case 'service-not-allowed':
      return 'Permiso de micrófono denegado. Actívalo en los ajustes del navegador o responde escribiendo.'
    case 'network':
      return 'El reconocimiento de voz necesita conexión a internet. Puedes responder escribiendo.'
    case 'no-speech':
      return 'No se detectó voz. Intenta de nuevo, más cerca del micrófono.'
    default:
      return 'El reconocimiento de voz falló. Puedes responder escribiendo.'
  }
}
