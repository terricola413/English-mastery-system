import { useEffect, useRef, useState } from 'react'
import type { Accent } from '../../content/types'
import { playRecording, recorderSupported, startRecording, type RecordingHandle } from '../../speech/recorder'
import { speak, stopSpeaking } from '../../speech/tts'
import { Button, Notice } from '../ui'

/** Record yourself saying `text`, then listen to your voice next to the model voice. Not graded, not saved. */
export function VoiceCompare({ text, accent = 'en-US', compact = false }: { text: string; accent?: Accent; compact?: boolean }) {
  const [state, setState] = useState<'idle' | 'starting' | 'recording' | 'playing'>('idle')
  const [url, setUrl] = useState<string | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [open, setOpen] = useState(!compact)
  const handle = useRef<RecordingHandle | null>(null)

  useEffect(() => () => {
    handle.current?.stop()
  }, [])
  useEffect(() => () => {
    if (url) URL.revokeObjectURL(url)
  }, [url])

  if (!recorderSupported()) return null

  if (!open)
    return (
      <button className="h-9 rounded-full px-3 text-sm text-zinc-600 ring-1 ring-zinc-200 dark:text-zinc-300 dark:ring-zinc-700" onClick={() => setOpen(true)}>
        🎙️ Grabarme
      </button>
    )

  const record = async () => {
    setErr(null)
    stopSpeaking()
    setState('starting')
    try {
      const h = await startRecording()
      handle.current = h
      setState('recording')
      const u = await h.result
      setUrl(u)
      setState('idle')
    } catch (e) {
      const name = (e as Error).name
      setErr(
        name === 'NotAllowedError'
          ? 'No hay permiso para el micrófono. En el iPhone: Ajustes → Safari → Micrófono → Permitir, y vuelve a intentarlo.'
          : 'No se pudo grabar. Inténtalo otra vez.',
      )
      setState('idle')
    } finally {
      handle.current = null
    }
  }
  const play = async (which: 'mine' | 'model' | 'both') => {
    setState('playing')
    try {
      if (which !== 'mine') await speak(text, { accent, rate: 0.95 }).catch(() => {})
      if (which !== 'model' && url) await playRecording(url)
    } finally {
      setState('idle')
    }
  }

  return (
    <div className="w-full space-y-2 rounded-xl bg-zinc-50 p-3 dark:bg-zinc-800/50">
      <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Grábate y compárate</p>
      {state === 'recording' || state === 'starting' ? (
        <Button full variant="danger" onClick={() => handle.current?.stop()}>
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white" />
          {state === 'starting' ? 'Activando micrófono…' : 'Grabando · toca para parar'}
        </Button>
      ) : (
        <Button full variant="secondary" disabled={state === 'playing'} onClick={() => void record()}>
          🎙️ {url ? 'Grabar otra vez' : 'Grabar mi voz'}
        </Button>
      )}
      {url && state !== 'recording' && state !== 'starting' && (
        <div className="grid grid-cols-3 gap-2">
          <Button variant="secondary" className="px-2 text-sm" disabled={state === 'playing'} onClick={() => void play('model')}>
            🔊 Modelo
          </Button>
          <Button variant="secondary" className="px-2 text-sm" disabled={state === 'playing'} onClick={() => void play('mine')}>
            ▶ Mi voz
          </Button>
          <Button variant="secondary" className="px-2 text-sm" disabled={state === 'playing'} onClick={() => void play('both')}>
            🔁 Los dos
          </Button>
        </div>
      )}
      {err && <Notice tone="amber">{err}</Notice>}
      <p className="text-[0.6875rem] text-zinc-500">
        {url
          ? '“Los dos” pone primero el modelo y luego tu voz. Fíjate en el ritmo, los sonidos finales y qué palabras se unen.'
          : 'Graba hasta 15 segundos. Tu grabación no se califica ni se guarda: es solo para que te escuches.'}
      </p>
    </div>
  )
}
