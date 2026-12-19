import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Badge, Button, Card, IdleBanner, Notice, ProgressBar, cx } from '../components/ui'
import { LISTENING } from '../content/listening'
import type { ListeningItem } from '../content/types'
import { recordAttempt, recordContent } from '../db/repo'
import { checkDictation, dictationId, dictationLines, type DictationResult } from '../engine/dictation'
import { difficultyOf } from '../engine/rating'
import { formatMinutes } from '../engine/stats'
import { useStudyTimer } from '../hooks/useStudyTimer'
import { speak, stopSpeaking, ttsSupported } from '../speech/tts'

const ACCENT_LABEL: Record<string, string> = { 'en-US': '🇺🇸 EE. UU.', 'en-GB': '🇬🇧 Reino Unido', 'en-AU': '🇦🇺 Australia', 'en-IN': '🇮🇳 India' }

export function DictationWords({ r }: { r: DictationResult }) {
  return (
    <p className="text-lg leading-relaxed">
      {r.words.map((w, k) => (
        <span
          key={k}
          className={cx(
            w.status === 'ok' && 'text-emerald-700 dark:text-emerald-300',
            w.status === 'typo' && 'text-amber-700 underline decoration-dotted dark:text-amber-300',
            w.status === 'missing' && 'rounded bg-rose-100 px-0.5 font-semibold text-rose-700 dark:bg-rose-500/20 dark:text-rose-300',
          )}
        >
          {w.w}{' '}
        </span>
      ))}
    </p>
  )
}

function Line({ item, idx, n, total, onDone }: { item: ListeningItem; idx: number; n: number; total: number; onDone: (score: number) => void }) {
  const line = item.lines[idx]
  const accent = item.speakers[line.speaker] ?? 'en-US'
  const [text, setText] = useState('')
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [res, setRes] = useState<DictationResult | null>(null)

  const play = async (rate: number) => {
    setPlaying(true)
    setPlays((p) => p + 1)
    try {
      await speak(line.text, { accent, rate })
    } finally {
      setPlaying(false)
    }
  }
  useEffect(() => {
    void play(0.95)
    return () => stopSpeaking()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const check = (given: string) => {
    stopSpeaking()
    const r = checkDictation(line.text, given)
    setRes(r)
    void recordAttempt({
      skill: 'listening',
      itemId: `${dictationId(item.id)}:${idx}`,
      difficulty: difficultyOf(item.level),
      score: r.score,
      correct: r.score >= 0.8,
      source: 'session',
      given,
      expected: line.text,
    })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <ProgressBar value={n / total} className="flex-1" />
        <span className="text-xs tabular-nums text-zinc-500">
          {n + 1}/{total}
        </span>
      </div>
      <p className="text-sm text-zinc-500">
        Escucha y escribe exactamente lo que oyes. Repite el audio las veces que necesites. Voz: {ACCENT_LABEL[accent] ?? accent}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <Button variant="secondary" disabled={playing} onClick={() => void play(0.95)}>
          🔊 Escuchar
        </Button>
        <Button variant="secondary" disabled={playing} onClick={() => void play(0.65)}>
          🐢 Lento
        </Button>
      </div>
      {!res ? (
        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault()
            if (text.trim()) check(text)
          }}
        >
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={3}
            autoCapitalize="sentences"
            autoCorrect="off"
            spellCheck={false}
            lang="en"
            placeholder="Escribe la frase en inglés…"
            className="w-full rounded-xl bg-white p-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
          />
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={() => check('')}>
              No la entiendo
            </Button>
            <Button type="submit" className="flex-1" disabled={!text.trim()}>
              Comprobar
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          <div className="rounded-xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wide text-zinc-500">La frase era</span>
              <Badge tone={res.score >= 0.8 ? 'green' : res.score >= 0.5 ? 'amber' : 'rose'}>{Math.round(res.score * 100)}%</Badge>
            </div>
            <DictationWords r={res} />
            <p className="mt-2 text-sm text-zinc-500">{line.es}</p>
          </div>
          {text.trim() && <p className="text-sm text-zinc-500">Escribiste: “{text.trim()}”</p>}
          {res.extra.length > 0 && <p className="text-sm text-zinc-500">Palabras de más: {res.extra.join(', ')}</p>}
          <p className="text-xs text-zinc-500">
            <span className="text-emerald-600 dark:text-emerald-400">Verde</span>: la oíste bien ·{' '}
            <span className="text-amber-600 underline decoration-dotted dark:text-amber-400">amarillo</span>: la oíste, pero con un error de ortografía ·{' '}
            <span className="font-semibold text-rose-600 dark:text-rose-400">rojo</span>: no la captaste. Escúchala otra vez fijándote en las rojas.
          </p>
          <Button full onClick={() => { stopSpeaking(); onDone(res.score) }}>
            {n + 1 < total ? 'Siguiente frase' : 'Ver resultado'}
          </Button>
        </div>
      )}
      <p className="text-right text-[0.6875rem] text-zinc-400">Reproducciones: {plays}</p>
    </div>
  )
}

export default function Dictation() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const item = LISTENING.find((l) => l.id === id)
  const lines = useMemo(() => (item ? dictationLines(item) : []), [item])
  const [started, setStarted] = useState(false)
  const [n, setN] = useState(0)
  const scores = useRef<number[]>([])
  const [done, setDone] = useState<number | null>(null)
  const timer = useStudyTimer('dictation', started && done === null)
  useEffect(() => () => stopSpeaking(), [])

  if (!item) return <p className="py-10 text-center text-sm text-zinc-500">Dictado no encontrado.</p>

  return (
    <div className="py-3">
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
        <div className="flex items-center justify-between">
          <Link to="/library?tab=dictation" className="text-sm text-zinc-500">
            ← Dictados
          </Link>
          <span className={cx('text-xs tabular-nums', timer.idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
            {timer.idle ? '⏸ ' : ''}
            {formatMinutes(timer.seconds)}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium">
          Dictado: {item.title} <span className="font-normal text-zinc-500">· {item.level}</span>
        </p>
        {timer.idle && (
          <div className="mt-2">
            <IdleBanner minutes={timer.threshold / 60} />
          </div>
        )}
      </div>

      {!started && (
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold tracking-tight">{item.title}</h1>
          <Card className="space-y-2 text-[0.9375rem]">
            <p>{item.situation}</p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Vas a escuchar {lines.length} frases de este audio, una por una, y escribir cada una. Al comprobar verás qué palabras captaste y cuáles no.
            </p>
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              El dictado entrena el oído para separar las palabras que en inglés suenan pegadas (“wanna”, “gonna”, “didja”…). No importan las mayúsculas ni los signos de puntuación.
            </p>
          </Card>
          {!ttsSupported() ? (
            <Notice tone="rose">Este dispositivo no tiene voces de texto a voz: el dictado necesita audio.</Notice>
          ) : (
            <Button full onClick={() => setStarted(true)}>
              Empezar el dictado
            </Button>
          )}
        </div>
      )}

      {started && done === null && (
        <Card>
          <Line
            key={n}
            item={item}
            idx={lines[n]}
            n={n}
            total={lines.length}
            onDone={async (s) => {
              scores.current.push(s)
              if (n + 1 < lines.length) setN(n + 1)
              else {
                const avg = scores.current.reduce((a, b) => a + b, 0) / scores.current.length
                await recordContent(dictationId(item.id), 'dictation', avg)
                setDone(avg)
              }
            }}
          />
        </Card>
      )}

      {done !== null && (
        <div className="space-y-4 py-2">
          <h1 className="text-2xl font-semibold tracking-tight">¡Dictado terminado!</h1>
          <Card className="space-y-2 text-sm">
            <div className="flex justify-between font-medium">
              <span>Palabras captadas</span>
              <span className="tabular-nums">{Math.round(done * 100)}%</span>
            </div>
            {lines.map((li, k) => (
              <div key={li} className="flex justify-between gap-3 text-zinc-600 dark:text-zinc-400">
                <span className="truncate">{item.lines[li].text}</span>
                <span className="tabular-nums">{Math.round((scores.current[k] ?? 0) * 100)}%</span>
              </div>
            ))}
          </Card>
          <Notice>
            {done >= 0.85
              ? 'Muy buen oído. Prueba un dictado de un nivel más alto.'
              : done >= 0.6
                ? 'Vas bien. Repite este dictado en unos días: notarás que captas más palabras.'
                : 'Es normal al principio. Repítelo con la versión lenta y fíjate en las palabras pequeñas (a, the, to, of), que son las que más se pierden.'}
          </Notice>
          <Button full onClick={() => nav('/library?tab=dictation')}>
            Volver a Dictados
          </Button>
        </div>
      )}
    </div>
  )
}
