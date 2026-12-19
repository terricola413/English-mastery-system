import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { SpeakButton } from '../components/activities/SpeakButton'
import { DictationInput, ModeSwitch, Recorder, Shadow, defaultMode, type InputMode } from '../components/activities/SpeechPractice'
import { VoiceCompare } from '../components/activities/VoiceCompare'
import { Badge, Button, Card, IdleBanner, Notice, ProgressBar, cx } from '../components/ui'
import { SOUND_BY_ID, type SoundSet } from '../content/pronunciation'
import { recordAttempt, recordContent } from '../db/repo'
import { judgeWord, buildTrials } from '../engine/pronunciation'
import { difficultyOf } from '../engine/rating'
import { formatMinutes } from '../engine/stats'
import { useStudyTimer } from '../hooks/useStudyTimer'
import { speak, stopSpeaking, ttsSupported } from '../speech/tts'

type Step = 'learn' | 'listen' | 'say' | 'sentences' | 'result'
const STEP_LABEL: Record<Step, string> = { learn: 'Aprende', listen: 'Escucha y elige', say: 'Dilo', sentences: 'Frases', result: 'Resultado' }

function ListenDrill({ set, onDone }: { set: SoundSet; onDone: (correct: number, total: number) => void }) {
  const trials = useMemo(() => buildTrials(set), [set])
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const correct = useRef(0)
  const t = trials[i]
  const play = () => speak(t.play, { accent: 'en-US', rate: 0.9 })
  useEffect(() => {
    if (ttsSupported()) void speak(t.play, { accent: 'en-US', rate: 0.9 })
  }, [t])
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <ProgressBar value={i / trials.length} className="flex-1" />
        <span className="text-xs tabular-nums text-zinc-500">
          {i + 1}/{trials.length}
        </span>
      </div>
      <p className="text-sm text-zinc-500">{set.classify ? '¿Cómo suena la terminación?' : '¿Qué palabra escuchaste?'}</p>
      <Button variant="secondary" full onClick={play}>
        🔊 Escuchar otra vez
      </Button>
      <div className={cx('grid gap-2', t.options.length === 2 ? 'grid-cols-2' : 'grid-cols-1')}>
        {t.options.map((o, k) => (
          <button
            key={o}
            disabled={picked !== null}
            onClick={() => {
              setPicked(k)
              const ok = k === t.answer
              if (ok) correct.current++
              void recordAttempt({
                skill: 'pronunciation',
                itemId: `${set.id}:listen:${t.play}`,
                difficulty: difficultyOf(set.level),
                score: ok ? 1 : 0,
                correct: ok,
                source: 'session',
                given: o,
                expected: t.options[t.answer],
              })
            }}
            className={cx(
              'min-h-12 rounded-xl px-3 py-3 text-lg font-medium ring-1 transition',
              picked === null && 'bg-white ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700',
              picked !== null && k === t.answer && 'bg-emerald-50 text-emerald-700 ring-emerald-400 dark:bg-emerald-500/10 dark:text-emerald-300',
              picked !== null && k === picked && k !== t.answer && 'bg-rose-50 text-rose-700 ring-rose-400 dark:bg-rose-500/10 dark:text-rose-300',
              picked !== null && k !== t.answer && k !== picked && 'opacity-50 ring-zinc-200 dark:ring-zinc-700',
            )}
          >
            {o}
          </button>
        ))}
      </div>
      {picked !== null && (
        <div className="space-y-2">
          <Notice tone={picked === t.answer ? 'accent' : 'rose'}>
            {picked === t.answer ? '¡Bien!' : 'No exactamente.'} La palabra era <strong>{t.play}</strong>
            {set.classify ? ` → ${t.options[t.answer]}` : ''}.
          </Notice>
          {!set.classify && (
            <div className="flex gap-2">
              {t.options.map((o) => (
                <SpeakButton key={o} text={o} rate={0.85} label={o} className="flex-1 justify-center" />
              ))}
            </div>
          )}
          <Button
            full
            onClick={() => {
              stopSpeaking()
              if (i + 1 < trials.length) {
                setI(i + 1)
                setPicked(null)
              } else onDone(correct.current, trials.length)
            }}
          >
            {i + 1 < trials.length ? 'Siguiente' : 'Continuar'}
          </Button>
        </div>
      )}
    </div>
  )
}

function SayDrill({ set, onDone }: { set: SoundSet; onDone: (correct: number, total: number) => void }) {
  const [i, setI] = useState(0)
  const [mode, setMode] = useState<InputMode>(defaultMode)
  const [res, setRes] = useState<{ ok: boolean; heard: string } | null>(null)
  const [tries, setTries] = useState(0)
  const scored = useRef({ c: 0, n: 0 })
  const item = set.say[i]

  const judge = (alts: string[]) => {
    const r = judgeWord(alts, item.word, item.not)
    setRes(r)
    if (tries === 0) {
      scored.current.n++
      if (r.ok) scored.current.c++
      void recordAttempt({
        skill: 'pronunciation',
        itemId: `${set.id}:say:${item.word}`,
        difficulty: difficultyOf(set.level),
        score: r.ok ? 1 : 0,
        correct: r.ok,
        source: 'session',
        given: r.heard,
        expected: item.word,
      })
    }
    setTries((x) => x + 1)
  }
  const next = () => {
    if (i + 1 < set.say.length) {
      setI(i + 1)
      setRes(null)
      setTries(0)
    } else onDone(scored.current.c, scored.current.n)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <ProgressBar value={i / set.say.length} className="flex-1" />
        <span className="text-xs tabular-nums text-zinc-500">
          {i + 1}/{set.say.length}
        </span>
      </div>
      <div className="rounded-xl bg-white p-4 text-center ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
        <p className="text-3xl font-semibold">{item.word}</p>
        <p className="mt-1 text-sm text-zinc-500">{item.es}</p>
        <div className="mt-3 flex justify-center gap-2">
          <SpeakButton text={item.word} rate={0.8} label="Lento" />
          <SpeakButton text={item.word} rate={1} label="Normal" />
        </div>
        {item.not && <p className="mt-2 text-xs text-zinc-500">Cuidado: que no suene como “{item.not}”.</p>}
      </div>
      <VoiceCompare key={`vc-${i}`} text={item.word} compact />
      {mode === 'mic' ? (
        <Recorder key={tries} label={res ? 'Intentar otra vez' : 'Decirlo'} onResult={judge} />
      ) : (
        <DictationInput key={tries} placeholder="Dicta la palabra" onSubmit={(t) => judge([t])} />
      )}
      <ModeSwitch mode={mode} setMode={setMode} />
      {res && (
        <Notice tone={res.ok ? 'accent' : 'amber'}>
          {res.ok ? '¡Se entendió bien! ' : 'Se entendió otra cosa. '}
          El reconocimiento escuchó: “{res.heard}”.
          <span className="mt-1 block text-xs opacity-80">
            Es una aproximación: si el reconocedor entiende la palabra correcta, tu pronunciación es clara. Solo cuenta tu primer intento.
          </span>
        </Notice>
      )}
      <div className="flex gap-2">
        <Button variant="ghost" onClick={next}>
          {res ? '' : 'No puedo grabar · '}Saltar
        </Button>
        <Button className="flex-1" disabled={!res} onClick={next}>
          Continuar
        </Button>
      </div>
    </div>
  )
}

export default function Pronunciation() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const set = SOUND_BY_ID.get(id)
  const [step, setStep] = useState<Step>('learn')
  const [sentence, setSentence] = useState(0)
  const listenScore = useRef<number | null>(null)
  const sayScore = useRef<number | null>(null)
  const timer = useStudyTimer('pronunciation', step !== 'result')
  useEffect(() => () => stopSpeaking(), [])

  if (!set) return <p className="py-10 text-center text-sm text-zinc-500">Sonido no encontrado.</p>

  const finish = async () => {
    const parts = [listenScore.current, sayScore.current].filter((x): x is number => x !== null)
    const score = parts.length ? parts.reduce((a, b) => a + b, 0) / parts.length : 0
    await recordContent(set.id, 'pronunciation', score)
    setStep('result')
  }
  const steps: Step[] = ['learn', 'listen', 'say', 'sentences']

  return (
    <div className="py-3">
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
        <div className="flex items-center justify-between">
          <Link to="/library?tab=sounds" className="text-sm text-zinc-500">
            ← Sonidos
          </Link>
          <span className={cx('text-xs tabular-nums', timer.idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
            {timer.idle ? '⏸ ' : ''}
            {formatMinutes(timer.seconds)}
          </span>
        </div>
        <div className="mt-2 flex gap-1">
          {steps.map((s, k) => (
            <div key={s} className={cx('h-1.5 flex-1 rounded-full', steps.indexOf(step) > k || step === 'result' ? 'bg-accent-500' : step === s ? 'bg-accent-300 dark:bg-accent-500/50' : 'bg-zinc-200 dark:bg-zinc-800')} />
          ))}
        </div>
        <p className="mt-2 text-sm font-medium">
          {set.title} <span className="font-normal text-zinc-500">· {STEP_LABEL[step]}</span>
        </p>
        {timer.idle && (
          <div className="mt-2">
            <IdleBanner minutes={timer.threshold / 60} />
          </div>
        )}
      </div>

      {step === 'learn' && (
        <div className="space-y-4">
          <h1 className="text-2xl font-semibold tracking-tight">{set.titleEs}</h1>
          <Card className="space-y-2 text-[0.9375rem]">
            {set.explanation.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Cómo hacerlo</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm">
              {set.howTo.map((h) => (
                <li key={h}>{h}</li>
              ))}
            </ul>
          </Card>
          {set.pairs && (
            <Card>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Escucha la diferencia</p>
              <div className="grid grid-cols-2 gap-2">
                {set.pairs.slice(0, 6).flat().map((w) => (
                  <SpeakButton key={w} text={w} rate={0.85} label={w} className="justify-center" />
                ))}
              </div>
            </Card>
          )}
          {set.classify && (
            <Card>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-zinc-500">Escucha los tres sonidos</p>
              <div className="grid grid-cols-3 gap-2">
                {[0, 1, 2].map((k) => {
                  const w = set.classify!.items.find((it) => it.answer === k)!.word
                  return <SpeakButton key={w} text={w} rate={0.85} label={w} className="justify-center" />
                })}
              </div>
            </Card>
          )}
          {!ttsSupported() && <Notice tone="rose">Este dispositivo no tiene voces de texto a voz: no podrás hacer el ejercicio de oído.</Notice>}
          <Button full onClick={() => setStep(ttsSupported() ? 'listen' : 'say')}>
            Empezar la práctica
          </Button>
        </div>
      )}

      {step === 'listen' && (
        <Card>
          <ListenDrill
            set={set}
            onDone={(c, n) => {
              listenScore.current = n ? c / n : null
              setStep('say')
            }}
          />
        </Card>
      )}

      {step === 'say' && (
        <Card>
          <SayDrill
            set={set}
            onDone={(c, n) => {
              sayScore.current = n ? c / n : null
              setStep('sentences')
            }}
          />
        </Card>
      )}

      {step === 'sentences' && (
        <Card>
          <p className="mb-3 text-xs text-zinc-500">
            Frase {sentence + 1} de {set.sentences.length} · repite imitando el sonido
          </p>
          <Shadow
            key={sentence}
            text={set.sentences[sentence].en}
            es={set.sentences[sentence].es}
            onDone={() => {
              if (sentence + 1 < set.sentences.length) setSentence(sentence + 1)
              else void finish()
            }}
          />
        </Card>
      )}

      {step === 'result' && (
        <div className="space-y-4 py-2">
          <h1 className="text-2xl font-semibold tracking-tight">¡Práctica terminada!</h1>
          <Card className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Oído (distinguir el sonido)</span>
              <span className="tabular-nums">{listenScore.current === null ? '—' : `${Math.round(listenScore.current * 100)}%`}</span>
            </div>
            <div className="flex justify-between">
              <span>Habla (primer intento)</span>
              <span className="tabular-nums">{sayScore.current === null ? '—' : `${Math.round(sayScore.current * 100)}%`}</span>
            </div>
          </Card>
          <Notice>Repite este sonido unos días seguidos: el oído mejora antes que la boca, y ambos con práctica corta y frecuente.</Notice>
          <Button full onClick={() => nav('/library?tab=sounds')}>
            Volver a Sonidos
          </Button>
        </div>
      )}
    </div>
  )
}

export function SoundBadge({ score }: { score?: number }) {
  if (score === undefined) return <Badge tone="accent">Nuevo</Badge>
  return <Badge tone={score >= 0.8 ? 'green' : 'amber'}>{Math.round(score * 100)}%</Badge>
}
