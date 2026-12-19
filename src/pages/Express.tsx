import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ExerciseRunner } from '../components/activities/ExerciseRunner'
import { ReviewQueue } from '../components/activities/ReviewQueue'
import { SpeakButton } from '../components/activities/SpeakButton'
import { SayIt } from '../components/activities/SpeechPractice'
import { VoiceCompare } from '../components/activities/VoiceCompare'
import { Button, Card, IdleBanner, Notice, ProgressBar, cx } from '../components/ui'
import { EXERCISE_BY_ID } from '../content'
import { tagLabel } from '../content/errorTags'
import { PHRASE_PACK_BY_ID } from '../content/phrasebook'
import { db } from '../db/db'
import { addPhraseCard, recordAttempt } from '../db/repo'
import { EXPRESS_REVIEWS, EXPRESS_SECONDS, expressExercises, phraseCardKey, phraseOfDay } from '../engine/express'
import { difficultyOf } from '../engine/rating'
import { dayKey, formatMinutes } from '../engine/stats'
import { useStudyTimer } from '../hooks/useStudyTimer'
import { stopSpeaking } from '../speech/tts'

type Step = 'review' | 'phrase' | 'say' | 'exercises' | 'more' | 'done'
const STEPS: Step[] = ['review', 'phrase', 'exercises']
const BANK = [...EXERCISE_BY_ID.values()].map((v) => v.ex)

export default function Express() {
  const nav = useNavigate()
  const [step, setStep] = useState<Step>('review')
  const [round, setRound] = useState(0)
  const summary = useRef({ reviews: 0, phraseOk: null as boolean | null, ex: 0, exOk: 0 })
  const timer = useStudyTimer('express', step !== 'done')
  useEffect(() => () => stopSpeaking(), [])

  const data = useLiveQuery(async () => {
    const [errors, topics, deck] = await Promise.all([db.errors.toArray(), db.topicProgress.toArray(), db.cards.where('kind').equals('phrase').primaryKeys()])
    return { errors, topics, deck: new Set(deck.map((k) => String(k).slice(2))) }
  }, [])
  // fixed for the whole session once loaded
  const plan = useMemo(() => {
    if (!data) return null
    const studied = new Set(data.topics.map((t) => t.topicId))
    const studiedEx = [...EXERCISE_BY_ID.values()].filter((v) => v.topic && studied.has(v.topic.id)).map((v) => v.ex)
    return { phrase: phraseOfDay(dayKey(), data.deck), ...expressExercises(data.errors, BANK, studiedEx) }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data === undefined])
  const extra = useMemo(() => (plan && round > 0 ? expressExercises(data?.errors ?? [], BANK, BANK.filter((e) => e.level === 'A2' || e.level === 'A2+'), Math.random(), 3).exercises : []), [round]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!plan) return null
  const pack = PHRASE_PACK_BY_ID.get(plan.phrase.packId)!
  const ph = plan.phrase.phrase
  const left = Math.max(0, EXPRESS_SECONDS - timer.seconds)
  const afterRound = () => setStep(timer.seconds >= EXPRESS_SECONDS ? 'done' : 'more')
  const idx = STEPS.indexOf(step === 'say' ? 'phrase' : step === 'more' || step === 'done' ? 'exercises' : step)

  return (
    <div className="py-3">
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-sm text-zinc-500">
            ← Hoy
          </Link>
          <span className={cx('text-xs tabular-nums', timer.idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
            {timer.idle ? '⏸ ' : ''}
            {Math.floor(timer.seconds / 60)}:{String(timer.seconds % 60).padStart(2, '0')} / 5:00
          </span>
        </div>
        <ProgressBar value={timer.seconds / EXPRESS_SECONDS} className="mt-2" tone={timer.seconds >= EXPRESS_SECONDS ? 'green' : undefined} />
        <p className="mt-2 text-sm font-medium">
          ⚡ Sesión exprés{' '}
          <span className="font-normal text-zinc-500">
            · {step === 'done' ? 'Terminada' : step === 'more' ? 'Un poco más' : `Paso ${idx + 1} de 3`}
          </span>
        </p>
        {timer.idle && (
          <div className="mt-2">
            <IdleBanner minutes={timer.threshold / 60} />
          </div>
        )}
      </div>

      {step === 'review' && (
        <Card>
          <h2 className="mb-1 text-lg font-semibold">1 · Repasos</h2>
          <p className="mb-3 text-sm text-zinc-500">Hasta {EXPRESS_REVIEWS} tarjetas, las más urgentes primero.</p>
          <ReviewQueue
            max={EXPRESS_REVIEWS}
            onFinish={(r) => {
              summary.current.reviews = r.reviewed
              setStep('phrase')
            }}
          />
        </Card>
      )}

      {step === 'phrase' && (
        <Card className="space-y-3">
          <h2 className="text-lg font-semibold">2 · Frase del día</h2>
          <p className="text-xs text-zinc-500">
            {pack.emoji} {pack.titleEs}
          </p>
          <div className="rounded-xl bg-white p-4 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">
            <p className="text-xl font-semibold">{ph.en}</p>
            <p className="mt-1 text-sm text-zinc-500">{ph.es}</p>
            {ph.note && <p className="mt-1 text-xs text-accent-700 dark:text-accent-400">💡 {ph.note}</p>}
            <div className="mt-3 flex flex-wrap gap-2">
              <SpeakButton text={ph.en} rate={0.85} label="Lento" />
              <SpeakButton text={ph.en} label="Normal" />
              <VoiceCompare text={ph.en} compact />
            </div>
          </div>
          <p className="text-sm text-zinc-500">Escúchala y repítela un par de veces. Luego la dirás de memoria.</p>
          <Button full onClick={() => setStep('say')}>
            Ya la tengo
          </Button>
        </Card>
      )}

      {step === 'say' && (
        <Card>
          <h2 className="mb-3 text-lg font-semibold">2 · Dila de memoria</h2>
          <SayIt
            es={ph.es}
            answers={[ph.en.replace(/[.!?]$/, ''), ...(ph.alt ?? [])]}
            onDone={async (r) => {
              summary.current.phraseOk = r.correct
              await recordAttempt({
                skill: r.mode === 'voice' ? 'speaking' : 'writing',
                itemId: `${pack.id}:${ph.en}`,
                difficulty: difficultyOf(pack.level),
                score: r.correct ? 1 : 0,
                correct: r.correct,
                source: 'session',
                given: r.given,
                expected: ph.en,
              })
              await addPhraseCard(phraseCardKey(pack.id, ph), { en: ph.en, es: ph.es, example: ph.en })
              setStep(plan.exercises.length ? 'exercises' : 'more')
            }}
          />
        </Card>
      )}

      {step === 'exercises' && (
        <Card>
          <h2 className="mb-1 text-lg font-semibold">3 · Ejercicio rápido</h2>
          <p className="mb-3 text-sm text-zinc-500">{plan.tag ? `Tu error más frecuente: ${tagLabel(plan.tag)}` : 'De los temas que ya estudiaste.'}</p>
          <ExerciseRunner
            exercises={plan.exercises}
            onFinish={(_, res) => {
              summary.current.ex += res.length
              summary.current.exOk += res.filter((x) => x.r.correct).length
              afterRound()
            }}
          />
        </Card>
      )}

      {step === 'more' && round === 0 && (
        <Card className="space-y-3">
          <p className="font-medium">¡Casi! Te faltan {Math.max(1, Math.ceil(left / 60))} min para completar los 5 minutos.</p>
          <p className="text-sm text-zinc-500">Un día cuenta para tu racha desde 5 minutos de estudio activo. Haz 3 ejercicios más para llegar.</p>
          <Button full onClick={() => setRound(1)}>
            3 ejercicios más
          </Button>
          <Button full variant="ghost" onClick={() => setStep('done')}>
            Terminar ya
          </Button>
        </Card>
      )}
      {step === 'more' && round > 0 && (
        <Card>
          <ExerciseRunner
            key={round}
            exercises={extra}
            onFinish={(_, res) => {
              summary.current.ex += res.length
              summary.current.exOk += res.filter((x) => x.r.correct).length
              if (timer.seconds >= EXPRESS_SECONDS) setStep('done')
              else setRound(round + 1)
            }}
          />
          {left > 0 && <p className="mt-3 text-center text-xs text-zinc-500">Faltan {Math.ceil(left / 60)} min para los 5 minutos</p>}
          <Button full variant="ghost" className="mt-2" onClick={() => setStep('done')}>
            Terminar ya
          </Button>
        </Card>
      )}

      {step === 'done' && (
        <div className="space-y-4 py-2">
          <h1 className="text-2xl font-semibold tracking-tight">⚡ ¡Exprés terminada!</h1>
          <Card className="space-y-1.5 text-sm">
            <div className="flex justify-between">
              <span>Tiempo activo</span>
              <span className="tabular-nums">{formatMinutes(timer.seconds)}</span>
            </div>
            <div className="flex justify-between">
              <span>Repasos</span>
              <span className="tabular-nums">{summary.current.reviews}</span>
            </div>
            <div className="flex justify-between">
              <span>Frase del día</span>
              <span>{summary.current.phraseOk === null ? '—' : summary.current.phraseOk ? '✓ bien dicha' : 'a repasar'}</span>
            </div>
            <div className="flex justify-between">
              <span>Ejercicios</span>
              <span className="tabular-nums">
                {summary.current.exOk}/{summary.current.ex}
              </span>
            </div>
          </Card>
          <Notice tone={timer.seconds >= EXPRESS_SECONDS ? 'accent' : 'amber'}>
            {timer.seconds >= EXPRESS_SECONDS
              ? '🔥 Hoy cuenta para tu racha. La frase del día quedó en tus repasos.'
              : 'Todavía no llegas a 5 minutos de estudio activo hoy en esta sesión: si estudias un poco más (repasos o Biblioteca), el día contará para tu racha.'}
          </Notice>
          <Button full onClick={() => nav('/')}>
            Volver a Hoy
          </Button>
        </div>
      )}
    </div>
  )
}
