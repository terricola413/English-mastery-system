import { useRef, useState } from 'react'
import type { Exercise, Skill } from '../../content/types'
import { recordAttempt } from '../../db/repo'
import { difficultyOf } from '../../engine/rating'
import { ProgressBar } from '../ui'
import { ExerciseView, type ExerciseResult } from './ExerciseView'

export function defaultSkill(ex: Exercise): Skill {
  return ex.kind === 'order' || ex.kind === 'translate' ? 'writing' : 'grammar'
}

/** Runs a list of exercises, records every answer and reports the score (0–1). */
export function ExerciseRunner({
  exercises,
  sessionId,
  skillFor = defaultSkill,
  cardOnFail = true,
  onFinish,
  title,
  source = 'session',
  hideFeedback = false,
}: {
  hideFeedback?: boolean
  source?: 'session' | 'diagnostic' | 'exam'
  exercises: Exercise[]
  sessionId?: string
  skillFor?: (ex: Exercise) => Skill
  cardOnFail?: boolean
  onFinish: (score: number, results: { ex: Exercise; r: ExerciseResult }[]) => void
  title?: string
}) {
  const [i, setI] = useState(0)
  const results = useRef<{ ex: Exercise; r: ExerciseResult }[]>([])
  if (!exercises.length) return null
  const ex = exercises[i]
  return (
    <div>
      <div className="mb-4 flex items-center gap-3">
        {title && <span className="text-xs font-medium text-zinc-500">{title}</span>}
        <ProgressBar value={i / exercises.length} className="flex-1" />
        <span className="text-xs tabular-nums text-zinc-500">
          {i + 1}/{exercises.length}
        </span>
      </div>
      <ExerciseView
        key={ex.id}
        ex={ex}
        hideFeedback={hideFeedback}
        nextLabel={i + 1 < exercises.length ? 'Siguiente' : 'Terminar'}
        onAnswer={(r) => {
          results.current.push({ ex, r })
          void recordAttempt({
            skill: skillFor(ex),
            itemId: ex.id,
            difficulty: difficultyOf(ex.level),
            score: r.correct ? 1 : 0,
            correct: r.correct,
            ms: r.ms,
            sessionId,
            source,
            tag: ex.tag,
            given: r.given,
            expected: r.expected,
            cardOnFail,
          })
        }}
        onNext={() => {
          if (i + 1 < exercises.length) setI(i + 1)
          else {
            const ok = results.current.filter((x) => x.r.correct).length
            onFinish(ok / exercises.length, results.current)
          }
        }}
      />
    </div>
  )
}
