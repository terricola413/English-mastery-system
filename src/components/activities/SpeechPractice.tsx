import { useRef, useState } from 'react'
import type { Accent } from '../../content/types'
import { checkAnswer, speechMatch } from '../../engine/answer'
import { isIos, listenOnce, sttErrorMessage, sttSupported } from '../../speech/stt'
import { speak, ttsSupported } from '../../speech/tts'
import { Button, Notice, cx } from '../ui'
import { SpeakButton } from './SpeakButton'
import { VoiceCompare } from './VoiceCompare'

function MicIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M10 2a3 3 0 0 0-3 3v5a3 3 0 1 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M5.5 9.5a.75.75 0 0 0-1.5 0 6 6 0 0 0 5.25 5.95V17.5h-2a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5h-2v-2.05A6 6 0 0 0 16 9.5a.75.75 0 0 0-1.5 0 4.5 4.5 0 0 1-9 0Z" />
    </svg>
  )
}

/** Where the spoken answer comes from: the browser's recognition or the phone keyboard's dictation. */
export type InputMode = 'mic' | 'dictation'

export function defaultMode(): InputMode {
  return sttSupported() ? 'mic' : 'dictation'
}

/** Tap to start, tap to finish. Shows what is being recognized live. */
export function Recorder({ onResult, label }: { onResult: (alts: string[]) => void; label: string }) {
  const [state, setState] = useState<'idle' | 'starting' | 'listening'>('idle')
  const [partial, setPartial] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const handle = useRef<{ stop: () => void } | null>(null)

  async function start() {
    setErr(null)
    setPartial('')
    setState('starting')
    const h = listenOnce({ onPartial: setPartial, onAudioStart: () => setState('listening') })
    handle.current = h
    try {
      const alts = await h.result
      if (!alts.length || !alts[0].trim()) setErr(sttErrorMessage('no-speech'))
      else onResult(alts)
    } catch (e) {
      setErr(sttErrorMessage((e as Error).message))
    } finally {
      setState('idle')
      handle.current = null
    }
  }

  return (
    <div className="space-y-2">
      {state === 'idle' ? (
        <Button full variant="secondary" onClick={start}>
          <MicIcon /> {label}
        </Button>
      ) : (
        <Button full variant="danger" onClick={() => handle.current?.stop()}>
          <span className="h-2.5 w-2.5 animate-pulse rounded-full bg-white" />
          {state === 'starting' ? 'Activando micrófono…' : 'Te escucho · toca para terminar'}
        </Button>
      )}
      {state !== 'idle' && (
        <p className="min-h-6 rounded-lg bg-zinc-50 px-3 py-2 text-sm text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-300">
          {partial || (state === 'listening' ? 'Habla ahora…' : 'Espera un segundo…')}
        </p>
      )}
      {err && <Notice tone="amber">{err}</Notice>}
    </div>
  )
}

/** Keyboard dictation: tap the 🎤 key on the phone keyboard and speak. Works in installed iPhone apps. */
export function DictationInput({ onSubmit, placeholder, hint = true }: { onSubmit: (t: string) => void; placeholder: string; hint?: boolean }) {
  const [text, setText] = useState('')
  return (
    <form
      className="space-y-2"
      onSubmit={(e) => {
        e.preventDefault()
        if (text.trim()) onSubmit(text)
      }}
    >
      {hint && (
        <p className="text-xs text-zinc-500">
          Toca el campo y luego el micrófono 🎤 del teclado{isIos() ? ' (abajo a la derecha)' : ''}. Habla en inglés y toca OK.
        </p>
      )}
      <div className="flex gap-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          autoCapitalize="off"
          autoCorrect="off"
          lang="en"
          className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
          placeholder={placeholder}
        />
        <Button type="submit" disabled={!text.trim()}>
          OK
        </Button>
      </div>
    </form>
  )
}

export function ModeSwitch({ mode, setMode }: { mode: InputMode; setMode: (m: InputMode) => void }) {
  if (!sttSupported()) return null
  return (
    <button className="text-left text-sm text-zinc-500 underline" onClick={() => setMode(mode === 'mic' ? 'dictation' : 'mic')}>
      {mode === 'mic' ? '¿El micrófono no te detecta? Usa el dictado del teclado' : 'Volver al botón de grabar'}
    </button>
  )
}

/**
 * Shadowing: listen → repeat. The repetition is compared word by word using the
 * browser's recognition or keyboard dictation; otherwise the learner self-rates.
 */
export function Shadow({
  text,
  es,
  accent = 'en-US',
  onDone,
}: {
  text: string
  es?: string
  accent?: Accent
  /** score is null when nothing could be measured (self-rated only). */
  onDone: (score: number | null, selfRating?: number) => void
}) {
  const [mode, setMode] = useState<InputMode>(defaultMode)
  const [res, setRes] = useState<ReturnType<typeof speechMatch> | null>(null)
  const [heard, setHeard] = useState('')
  const [tries, setTries] = useState(0)
  const [showText, setShowText] = useState(true)
  const [selfRate, setSelfRate] = useState(false)

  function evaluate(alts: string[]) {
    const best = alts.map((a) => ({ a, m: speechMatch(a, text) })).sort((x, y) => y.m.score - x.m.score)[0]
    setHeard(best.a)
    setRes(best.m)
    setTries((t) => t + 1)
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
        <p className={cx('text-lg font-medium leading-snug', !showText && 'blur-sm select-none')}>
          {res
            ? res.words.map((w, i) => (
                <span key={i} className={w.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 underline decoration-dotted dark:text-rose-400'}>
                  {w.w}{' '}
                </span>
              ))
            : text}
        </p>
        {es && <p className="mt-1 text-sm text-zinc-500">{es}</p>}
        <div className="mt-3 flex flex-wrap gap-2">
          <SpeakButton text={text} accent={accent} rate={0.8} label="Lento" />
          <SpeakButton text={text} accent={accent} rate={1} label="Normal" />
          <button className="h-9 rounded-full px-3 text-sm text-zinc-500 ring-1 ring-zinc-200 dark:ring-zinc-700" onClick={() => setShowText(!showText)}>
            {showText ? 'Ocultar texto' : 'Mostrar texto'}
          </button>
        </div>
      </div>
      <p className="text-sm text-zinc-500">
        Escucha y repite en voz alta imitando ritmo, entonación y las palabras que se unen. Repite varias veces si lo necesitas.
      </p>
      <VoiceCompare text={text} accent={accent} compact />

      {selfRate ? (
        <div className="space-y-2">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Repite en voz alta y evalúate con honestidad:</p>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="secondary" onClick={() => onDone(null, 0)}>Me costó</Button>
            <Button variant="secondary" onClick={() => onDone(null, 1)}>Casi</Button>
            <Button variant="secondary" onClick={() => onDone(null, 2)}>Lo logré</Button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {mode === 'mic' ? (
            <Recorder key={tries} label={res ? 'Intentar otra vez' : 'Grabar mi repetición'} onResult={evaluate} />
          ) : (
            <DictationInput key={tries} placeholder="Dicta la frase aquí" onSubmit={(t) => evaluate([t])} />
          )}
          <ModeSwitch mode={mode} setMode={setMode} />
          {res && (
            <Notice tone={res.score >= 0.8 ? 'accent' : 'amber'}>
              Coincidencia: <strong>{Math.round(res.score * 100)}%</strong> de las palabras. Se entendió: “{heard}”.
              <span className="mt-1 block text-xs opacity-80">
                Es una aproximación del reconocimiento de voz, no una evaluación fonética exacta.
              </span>
            </Notice>
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => setSelfRate(true)}>
              No puedo grabar
            </Button>
            <Button className="flex-1" disabled={!res} onClick={() => onDone(res!.score)}>
              Continuar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Spanish prompt → say it in English (microphone, keyboard dictation or typing). */
export function SayIt({
  es,
  answers,
  onDone,
  hideFeedback = false,
}: {
  es: string
  answers: string[]
  onDone: (r: { correct: boolean; given: string; mode: 'voice' | 'text' }) => void
  /** Exam mode: keep the answer and show the correction only at the end. */
  hideFeedback?: boolean
}) {
  const [mode, setMode] = useState<InputMode | 'text'>(defaultMode)
  const [result, setResult] = useState<{ correct: boolean; given: string } | null>(null)

  const judge = (alts: string[]) => {
    const ok = alts.find((a) => checkAnswer(a, answers, true).correct)
    setResult({ correct: !!ok, given: ok ?? alts[0] })
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-zinc-500">Dilo en inglés, sin traducir palabra por palabra</p>
        <p className="mt-1 text-lg font-medium">{es}</p>
      </div>
      {!result && (
        <>
          {mode === 'mic' && <Recorder label="Hablar" onResult={judge} />}
          {mode === 'dictation' && <DictationInput placeholder="Dicta tu respuesta" onSubmit={(t) => judge([t])} />}
          {mode === 'text' && (
            <DictationInput hint={false} placeholder="Escribe en inglés" onSubmit={(t) => setResult({ correct: checkAnswer(t, answers).correct, given: t })} />
          )}
          <div className="flex flex-col items-start gap-1">
            {mode !== 'text' && <ModeSwitch mode={mode} setMode={setMode} />}
            <button className="text-sm text-zinc-500 underline" onClick={() => setMode(mode === 'text' ? defaultMode() : 'text')}>
              {mode === 'text' ? 'Volver a hablar' : 'Prefiero escribir'}
            </button>
          </div>
        </>
      )}
      {result && hideFeedback && (
        <div className="space-y-3">
          <p className="rounded-xl bg-zinc-100 p-3 text-sm text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-300">
            Respuesta guardada: “{result.given}”. Verás la corrección al final del examen.
          </p>
          <Button full onClick={() => onDone({ ...result, mode: mode === 'text' ? 'text' : 'voice' })}>
            Continuar
          </Button>
        </div>
      )}
      {result && !hideFeedback && (
        <div className="space-y-3">
          <Notice tone={result.correct ? 'accent' : 'rose'}>
            <p className="font-semibold">{result.correct ? '¡Bien dicho!' : 'Casi. Compara con una versión natural:'}</p>
            {!result.correct && <p className="mt-1">Dijiste: “{result.given}”</p>}
            <p className="mt-1">
              Versión natural: <strong>{answers[0].charAt(0).toUpperCase() + answers[0].slice(1)}</strong>
            </p>
          </Notice>
          {ttsSupported() && (
            <Button variant="secondary" full onClick={() => speak(answers[0], { accent: 'en-US' })}>
              Escuchar la versión natural
            </Button>
          )}
          <Button full onClick={() => onDone({ ...result, mode: mode === 'text' ? 'text' : 'voice' })}>
            Continuar
          </Button>
        </div>
      )}
    </div>
  )
}
