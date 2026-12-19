import { useMemo, useRef, useState } from 'react'
import { tagLabel } from '../../content/errorTags'
import type { Exercise } from '../../content/types'
import { checkAnswer, shuffle } from '../../engine/answer'
import { Button, cx } from '../ui'

export interface ExerciseResult {
  correct: boolean
  given: string
  expected: string
  ms: number
}

function seedOf(id: string) {
  let h = 0
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0
  return (h % 1000) / 1000 + 0.0001
}

/** Renders any exercise type, checks the answer and shows feedback with the explanation. */
export function ExerciseView({
  ex,
  onAnswer,
  onNext,
  nextLabel = 'Continuar',
  hideFeedback = false,
}: {
  ex: Exercise
  onAnswer: (r: ExerciseResult) => void
  onNext: () => void
  nextLabel?: string
  /** Exam mode: save the answer without saying if it is right; the review comes at the end. */
  hideFeedback?: boolean
}) {
  const started = useRef(Date.now())
  const [result, setResult] = useState<ExerciseResult | null>(null)
  const [text, setText] = useState('')
  const [picked, setPicked] = useState<number[]>([])
  const [choice, setChoice] = useState<number | null>(null)

  const bank = useMemo(() => (ex.kind === 'order' ? shuffle(ex.words.map((w, i) => ({ w, i })), seedOf(ex.id)) : []), [ex])

  function submit(given: string, correct: boolean, expected: string) {
    if (result) return
    const r = { correct, given, expected, ms: Date.now() - started.current }
    setResult(r)
    onAnswer(r)
  }

  function check() {
    switch (ex.kind) {
      case 'gap':
      case 'translate':
      case 'transform': {
        const c = checkAnswer(text, ex.answers)
        submit(text, c.correct, ex.answers[0])
        break
      }
      case 'order': {
        const given = picked.map((i) => ex.words[i]).join(' ')
        const target = ex.words.join(' ')
        const c = checkAnswer(given, [target, ...(ex.alt ?? [])])
        submit(given, c.correct, target)
        break
      }
    }
  }

  const done = result !== null

  return (
    <div className="space-y-4">
      {/* Prompt */}
      {ex.kind === 'mc' && (
        <div>
          <p className="text-lg font-medium leading-snug">{ex.prompt}</p>
          {ex.promptEs && <p className="mt-1 text-sm text-zinc-500">{ex.promptEs}</p>}
        </div>
      )}
      {ex.kind === 'gap' && (
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Completa</p>
          <p className="mt-1 text-lg font-medium leading-snug">{ex.sentence}</p>
          {ex.hint && <p className="mt-1 text-sm text-zinc-500">Pista: {ex.hint}</p>}
        </div>
      )}
      {ex.kind === 'translate' && (
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Dilo en inglés</p>
          <p className="mt-1 text-lg font-medium leading-snug">{ex.es}</p>
        </div>
      )}
      {ex.kind === 'transform' && (
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">{ex.instruction}</p>
          <p className="mt-1 text-lg font-medium leading-snug">{ex.source}</p>
        </div>
      )}
      {ex.kind === 'order' && (
        <div>
          <p className="text-xs uppercase tracking-wide text-zinc-500">Construye la oración</p>
          <p className="mt-1 text-lg font-medium leading-snug">{ex.es}</p>
        </div>
      )}

      {/* Input */}
      {ex.kind === 'mc' && (
        <div className="grid gap-2">
          {ex.options.map((o, i) => {
            const isAnswer = i === ex.answer
            const isChoice = i === choice
            return (
              <button
                key={i}
                disabled={done}
                onClick={() => {
                  setChoice(i)
                  submit(o, i === ex.answer, ex.options[ex.answer])
                }}
                className={cx(
                  'min-h-12 rounded-xl px-4 py-3 text-left text-[0.9375rem] ring-1 transition',
                  !done && 'bg-white ring-zinc-200 hover:ring-accent-400 dark:bg-zinc-900 dark:ring-zinc-700',
                  done && hideFeedback && isChoice && 'bg-accent-50 ring-2 ring-accent-500 dark:bg-accent-500/15',
                  done && hideFeedback && !isChoice && 'opacity-50 ring-zinc-200 dark:ring-zinc-800',
                  done && !hideFeedback && isAnswer && 'bg-emerald-50 ring-emerald-400 dark:bg-emerald-500/10',
                  done && !hideFeedback && isChoice && !isAnswer && 'bg-rose-50 ring-rose-400 dark:bg-rose-500/10',
                  done && !hideFeedback && !isAnswer && !isChoice && 'opacity-50 ring-zinc-200 dark:ring-zinc-800',
                )}
              >
                {o}
              </button>
            )
          })}
        </div>
      )}

      {(ex.kind === 'gap' || ex.kind === 'translate' || ex.kind === 'transform') && (
        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (text.trim()) check()
          }}
        >
          <input
            autoFocus
            disabled={done}
            value={text}
            onChange={(e) => setText(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            placeholder="Escribe tu respuesta"
            className="w-full rounded-xl bg-white px-4 py-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
          />
        </form>
      )}

      {ex.kind === 'order' && (
        <div className="space-y-3">
          <div className="flex min-h-14 flex-wrap gap-2 rounded-xl bg-white p-2 ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700">
            {picked.map((idx, k) => (
              <button
                key={k}
                disabled={done}
                onClick={() => setPicked(picked.filter((_, j) => j !== k))}
                className="rounded-lg bg-accent-50 px-3 py-2 text-[0.9375rem] text-accent-700 dark:bg-accent-500/15 dark:text-accent-400"
              >
                {ex.words[idx]}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            {bank.map(({ w, i }) => (
              <button
                key={i}
                disabled={done || picked.includes(i)}
                onClick={() => setPicked([...picked, i])}
                className={cx(
                  'rounded-lg px-3 py-2 text-[0.9375rem] ring-1 ring-zinc-200 dark:ring-zinc-700',
                  picked.includes(i) ? 'opacity-30' : 'bg-white dark:bg-zinc-900',
                )}
              >
                {w}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Actions / feedback */}
      {!done && ex.kind !== 'mc' && (
        <div className="flex gap-2">
          <Button
            variant="ghost"
            onClick={() => submit('', false, ex.kind === 'order' ? ex.words.join(' ') : ex.answers[0])}
          >
            No sé
          </Button>
          <Button
            className="flex-1"
            disabled={ex.kind === 'order' ? picked.length !== ex.words.length : !text.trim()}
            onClick={check}
          >
            Comprobar
          </Button>
        </div>
      )}

      {done && hideFeedback && (
        <p className="rounded-xl bg-zinc-100 p-3 text-sm text-zinc-600 dark:bg-zinc-800/60 dark:text-zinc-300">
          Respuesta guardada. Verás si es correcta al final del examen.
        </p>
      )}
      {done && !hideFeedback && (
        <div
          className={cx(
            'rounded-xl p-4 text-sm',
            result.correct ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200',
          )}
        >
          <p className="font-semibold">{result.correct ? '¡Correcto!' : 'No exactamente'}</p>
          {!result.correct && (
            <>
              {result.given && (
                <p className="mt-1">
                  Tu respuesta: <span className="line-through opacity-70">{result.given}</span>
                </p>
              )}
              <p className="mt-1">
                Correcto: <strong>{result.expected}</strong>
              </p>
            </>
          )}
          <p className="mt-2 opacity-90">{ex.explain}</p>
          {!result.correct && ex.tag && <p className="mt-2 text-xs opacity-75">Registrado como: {tagLabel(ex.tag)}</p>}
        </div>
      )}
      {done && (
        <Button full onClick={onNext}>
          {nextLabel}
        </Button>
      )}
    </div>
  )
}
