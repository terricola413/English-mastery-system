import { useEffect, useRef, useState } from 'react'
import { EXERCISE_BY_ID, type Exercise } from '../../content'
import { VOCAB_BY_ID } from '../../content/vocab'
import type { Card as CardRow } from '../../db/db'
import { dueCards, reviewCard } from '../../db/repo'
import { checkAnswer } from '../../engine/answer'
import { GRADE_LABEL, MIN, describeInterval, gradeFromRecall, type Grade, type SrsState } from '../../engine/srs'
import { Button, Card, Notice, ProgressBar } from '../ui'
import { ExerciseView, type ExerciseResult } from './ExerciseView'
import { SpeakButton } from './SpeakButton'
import { VocabCard } from './VocabCard'

function blank(sentence: string, target: string) {
  const i = sentence.toLowerCase().indexOf(target.toLowerCase())
  if (i < 0) return null
  return sentence.slice(0, i) + '_____' + sentence.slice(i + target.length)
}

/** Active-recall card: the learner types the missing word/expression in context. */
function RecallCard({ card, onGraded }: { card: CardRow; onGraded: (g: Grade, correct: boolean, ms: number, given: string, expected: string) => void }) {
  const started = useRef(Date.now())
  const [text, setText] = useState('')
  const [res, setRes] = useState<{ correct: boolean; typo: boolean; ms: number } | null>(null)
  const v = card.kind === 'vocab' ? VOCAB_BY_ID.get(card.ref) : undefined
  const p = card.payload
  const target = v ? v.gap : p?.en ?? ''
  const sentence = v ? v.affirmative : p?.example ?? ''
  const prompt = blank(sentence, target)
  const accepted = v ? [v.gap, v.en.replace(/\s*\(.*?\)/g, '')] : [target]
  const es = v ? v.es : p?.es

  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs uppercase tracking-wide text-zinc-500">Recuerda la expresión en inglés</p>
        <p className="mt-1 text-lg font-medium">{es}</p>
        {prompt && <p className="mt-2 rounded-lg bg-zinc-100 px-3 py-2 text-[0.9375rem] dark:bg-zinc-800">{prompt}</p>}
      </div>
      {!res ? (
        <form
          className="space-y-2"
          onSubmit={(e) => {
            e.preventDefault()
            if (!text.trim()) return
            const c = checkAnswer(text, accepted, true)
            setRes({ correct: c.correct, typo: c.typo, ms: Date.now() - started.current })
          }}
        >
          <input
            autoFocus
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="w-full rounded-xl bg-white px-4 py-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
            placeholder="Escribe sin mirar"
          />
          <div className="flex gap-2">
            <Button type="button" variant="ghost" onClick={() => setRes({ correct: false, typo: false, ms: Date.now() - started.current })}>
              No me acuerdo
            </Button>
            <Button type="submit" className="flex-1" disabled={!text.trim()}>
              Comprobar
            </Button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          <Notice tone={res.correct ? 'accent' : 'rose'}>
            <p className="font-semibold">{res.correct ? (res.typo ? 'Correcto, con un pequeño error de escritura' : '¡Correcto!') : 'Repásala'}</p>
            <p className="mt-1">
              Respuesta: <strong>{target}</strong>
            </p>
          </Notice>
          {v ? (
            <VocabCard v={v} />
          ) : (
            <Card className="flex items-center justify-between gap-2">
              <span>{sentence}</span>
              <SpeakButton text={sentence} />
            </Card>
          )}
          <div className="flex gap-2">
            {res.correct && !res.typo && (
              <Button variant="secondary" onClick={() => onGraded(3, true, res.ms, text, target)}>
                Fue fácil
              </Button>
            )}
            <Button className="flex-1" onClick={() => onGraded(gradeFromRecall(res.correct, res.ms, { typo: res.typo }), res.correct, res.ms, text, target)}>
              Continuar
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Re-do a previously failed exercise; the grade is applied when the learner continues. */
function ExerciseReview({ ex, onGraded }: { ex: Exercise; onGraded: (g: Grade, correct: boolean, ms: number, given: string, expected: string) => void }) {
  const pending = useRef<ExerciseResult | null>(null)
  return (
    <div>
      <p className="mb-3 text-xs uppercase tracking-wide text-zinc-500">Ejercicio que fallaste antes</p>
      <ExerciseView
        ex={ex}
        onAnswer={(r) => (pending.current = r)}
        onNext={() => {
          const r = pending.current!
          onGraded(gradeFromRecall(r.correct, r.ms), r.correct, r.ms, r.given, r.expected)
        }}
      />
    </div>
  )
}

/** Spaced-repetition session over due cards, with in-session relearning. */
export function ReviewQueue({ max = 60, sessionId, onFinish }: { max?: number; sessionId?: string; onFinish: (r: { reviewed: number; correct: number }) => void }) {
  const [queue, setQueue] = useState<CardRow[] | null>(null)
  const [idx, setIdx] = useState(0)
  const [last, setLast] = useState<{ grade: Grade; next: SrsState } | null>(null)
  const stats = useRef({ reviewed: 0, correct: 0 })
  const requeued = useRef(new Map<string, number>())

  useEffect(() => {
    void dueCards().then((c) => setQueue(c.sort((a, b) => a.due - b.due).slice(0, max)))
  }, [max])

  if (!queue) return <p className="py-6 text-center text-sm text-zinc-500">Cargando repasos…</p>
  if (!queue.length)
    return (
      <div className="space-y-3 py-4 text-center">
        <p className="font-medium">No tienes repasos pendientes.</p>
        <p className="text-sm text-zinc-500">Las palabras y ejercicios aparecen aquí cuando toca recordarlos.</p>
        <Button full onClick={() => onFinish({ reviewed: 0, correct: 0 })}>
          Continuar
        </Button>
      </div>
    )
  if (idx >= queue.length)
    return (
      <div className="space-y-3 py-4 text-center">
        <p className="text-lg font-semibold">Repaso terminado</p>
        <p className="text-sm text-zinc-500">
          {stats.current.reviewed} repasos · {stats.current.correct} correctos
        </p>
        <Button full onClick={() => onFinish(stats.current)}>
          Continuar
        </Button>
      </div>
    )

  const card = queue[idx]

  async function graded(g: Grade, correct: boolean, ms: number, given: string, expected: string) {
    const next = await reviewCard(card.id, g, correct, ms, given, expected, sessionId)
    stats.current.reviewed++
    if (correct) stats.current.correct++
    let q = queue!
    if (next && next.due < Date.now() + 15 * MIN) {
      const n = requeued.current.get(card.id) ?? 0
      if (n < 2) {
        requeued.current.set(card.id, n + 1)
        q = [...q, { ...card, ...next }]
        setQueue(q)
      }
    }
    if (next) setLast({ grade: g, next })
    setIdx(idx + 1)
  }

  const ex = card.kind === 'exercise' ? EXERCISE_BY_ID.get(card.ref)?.ex : undefined

  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        <ProgressBar value={idx / queue.length} className="flex-1" />
        <span className="text-xs tabular-nums text-zinc-500">
          {idx + 1}/{queue.length}
        </span>
      </div>
      {last && (
        <p className="mb-3 text-xs text-zinc-500">
          Anterior: {GRADE_LABEL[last.grade]} · vuelve en {describeInterval(last.next, Date.now())}
        </p>
      )}
      {ex ? (
        <ExerciseReview key={`${card.id}-${idx}`} ex={ex} onGraded={graded} />
      ) : (
        <RecallCard key={`${card.id}-${idx}`} card={card} onGraded={graded} />
      )}
    </div>
  )
}
