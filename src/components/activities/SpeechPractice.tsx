import { useState } from 'react'
import type { Accent } from '../../content/types'
import { checkAnswer, speechMatch } from '../../engine/answer'
import { listenOnce, sttErrorMessage, sttSupported } from '../../speech/stt'
import { speak, ttsSupported } from '../../speech/tts'
import { Button, Notice, cx } from '../ui'
import { SpeakButton } from './SpeakButton'

function MicIcon() {
  return (
    <svg viewBox="0 0 20 20" className="h-5 w-5" fill="currentColor" aria-hidden>
      <path d="M10 2a3 3 0 0 0-3 3v5a3 3 0 1 0 6 0V5a3 3 0 0 0-3-3Z" />
      <path d="M5.5 9.5a.75.75 0 0 0-1.5 0 6 6 0 0 0 5.25 5.95V17.5h-2a.75.75 0 0 0 0 1.5h5.5a.75.75 0 0 0 0-1.5h-2v-2.05A6 6 0 0 0 16 9.5a.75.75 0 0 0-1.5 0 4.5 4.5 0 0 1-9 0Z" />
    </svg>
  )
}

/**
 * Shadowing: listen → repeat. With speech recognition, words are compared one by one.
 * Without it, the learner self-rates honestly (and no pronunciation score is recorded).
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
  /** score is null when there was no speech recognition (self-rated only). */
  onDone: (score: number | null, selfRating?: number) => void
}) {
  const [listening, setListening] = useState(false)
  const [res, setRes] = useState<ReturnType<typeof speechMatch> | null>(null)
  const [err, setErr] = useState<string | null>(null)
  const [heard, setHeard] = useState('')
  const [showText, setShowText] = useState(true)
  const stt = sttSupported()

  async function record() {
    setErr(null)
    setListening(true)
    try {
      const alts = await listenOnce('en-US').result
      const best = alts.map((a) => ({ a, m: speechMatch(a, text) })).sort((x, y) => y.m.score - x.m.score)[0]
      if (!best) setErr(sttErrorMessage('no-speech'))
      else {
        setHeard(best.a)
        setRes(best.m)
      }
    } catch (e) {
      setErr(sttErrorMessage((e as Error).message))
    } finally {
      setListening(false)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
        <div className="flex items-start justify-between gap-3">
          <p className={cx('text-lg font-medium leading-snug', !showText && 'blur-sm select-none')}>
            {res
              ? res.words.map((w, i) => (
                  <span key={i} className={w.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 underline decoration-dotted dark:text-rose-400'}>
                    {w.w}{' '}
                  </span>
                ))
              : text}
          </p>
        </div>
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
      {stt ? (
        <div className="space-y-3">
          <Button full variant={listening ? 'danger' : 'secondary'} onClick={record} disabled={listening}>
            <MicIcon /> {listening ? 'Escuchando… habla ahora' : res ? 'Intentar otra vez' : 'Grabar mi repetición'}
          </Button>
          {err && <Notice tone="amber">{err}</Notice>}
          {res && (
            <Notice tone={res.score >= 0.8 ? 'accent' : 'amber'}>
              Coincidencia: <strong>{Math.round(res.score * 100)}%</strong> de las palabras reconocidas. Escuché: “{heard}”.
              <span className="mt-1 block text-xs opacity-80">
                Es una aproximación del reconocimiento de voz, no una evaluación fonética exacta.
              </span>
            </Notice>
          )}
          <div className="flex gap-2">
            <Button variant="ghost" onClick={() => onDone(null, 1)}>
              Saltar
            </Button>
            <Button className="flex-1" disabled={!res} onClick={() => onDone(res!.score)}>
              Continuar
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-2">
          <Notice>
            Tu navegador no ofrece reconocimiento de voz, así que no puedo medir tu pronunciación. Repite en voz alta y evalúate con honestidad:
          </Notice>
          <div className="grid grid-cols-3 gap-2">
            <Button variant="secondary" onClick={() => onDone(null, 0)}>Me costó</Button>
            <Button variant="secondary" onClick={() => onDone(null, 1)}>Casi</Button>
            <Button variant="secondary" onClick={() => onDone(null, 2)}>Lo logré</Button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Spanish prompt → say it in English (speech or typing). */
export function SayIt({
  es,
  answers,
  onDone,
}: {
  es: string
  answers: string[]
  onDone: (r: { correct: boolean; given: string; mode: 'voice' | 'text' }) => void
}) {
  const [mode, setMode] = useState<'voice' | 'text'>(sttSupported() ? 'voice' : 'text')
  const [listening, setListening] = useState(false)
  const [text, setText] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [result, setResult] = useState<{ correct: boolean; given: string } | null>(null)

  async function record() {
    setErr(null)
    setListening(true)
    try {
      const alts = await listenOnce('en-US').result
      if (!alts.length) {
        setErr(sttErrorMessage('no-speech'))
        return
      }
      const ok = alts.find((a) => checkAnswer(a, answers, true).correct)
      setResult({ correct: !!ok, given: ok ?? alts[0] })
    } catch (e) {
      setErr(sttErrorMessage((e as Error).message))
      setMode('text')
    } finally {
      setListening(false)
    }
  }

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-zinc-500">Dilo en inglés, sin traducir palabra por palabra</p>
        <p className="mt-1 text-lg font-medium">{es}</p>
      </div>
      {!result && mode === 'voice' && (
        <>
          <Button full variant={listening ? 'danger' : 'secondary'} onClick={record} disabled={listening}>
            <MicIcon /> {listening ? 'Escuchando…' : 'Hablar'}
          </Button>
          <button className="text-sm text-zinc-500 underline" onClick={() => setMode('text')}>
            Prefiero escribir
          </button>
        </>
      )}
      {!result && mode === 'text' && (
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            setResult({ correct: checkAnswer(text, answers).correct, given: text })
          }}
        >
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3 text-[16px] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
            placeholder="Escribe en inglés"
          />
          <Button type="submit">OK</Button>
        </form>
      )}
      {err && <Notice tone="amber">{err}</Notice>}
      {result && (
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
          <Button full onClick={() => onDone({ ...result, mode })}>
            Continuar
          </Button>
        </div>
      )}
    </div>
  )
}
