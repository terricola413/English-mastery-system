import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ExerciseRunner } from '../components/activities/ExerciseRunner'
import { ExerciseView } from '../components/activities/ExerciseView'
import { Shadow } from '../components/activities/SpeechPractice'
import { Button, Card, Notice, ProgressBar, cx } from '../components/ui'
import { DIAGNOSTIC_BANK, DIAGNOSTIC_READ_ALOUD, DIAGNOSTIC_WRITING, SPEAKING_CAN_DO } from '../content/diagnostic'
import { SKILL_LABEL, type DiagnosticItem } from '../content/types'
import { db } from '../db/db'
import { getSkills, recordAttempt, setSelfAssessed, updateProfile } from '../db/repo'
import { INITIAL_RATING, LEVEL_DIFFICULTY, updateRating } from '../engine/rating'
import { sttSupported } from '../speech/stt'
import { speak, ttsSupported } from '../speech/tts'

const RECEPTIVE: DiagnosticItem['skill'][] = ['vocabulary', 'grammar', 'reading', 'listening']
const PER_SKILL = 4

type Stage = 'receptive' | 'writing' | 'speaking' | 'readaloud' | 'saving'

function nextItem(skill: DiagnosticItem['skill'], rating: number, used: Set<string>) {
  return DIAGNOSTIC_BANK.filter((i) => i.skill === skill && !used.has(i.id)).sort(
    (a, b) => Math.abs(LEVEL_DIFFICULTY[a.level] - rating) - Math.abs(LEVEL_DIFFICULTY[b.level] - rating),
  )[0]
}

function ListeningStimulus({ item }: { item: DiagnosticItem }) {
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const s = item.stimulus!
  return (
    <div className="mb-5 rounded-xl bg-accent-50 p-4 dark:bg-accent-500/10">
      <p className="text-sm text-accent-700 dark:text-accent-400">Escucha (máximo 2 veces). No hay texto: es parte del diagnóstico.</p>
      <Button
        className="mt-3"
        disabled={plays >= 2 || playing}
        onClick={async () => {
          setPlaying(true)
          setPlays((p) => p + 1)
          await speak(s.text, { accent: s.accent, rate: s.rate })
          setPlaying(false)
        }}
      >
        {playing ? 'Reproduciendo…' : plays === 0 ? 'Escuchar' : plays === 1 ? 'Escuchar otra vez' : 'Sin más reproducciones'}
      </Button>
    </div>
  )
}

export default function Diagnostic() {
  const nav = useNavigate()
  const tts = ttsSupported()
  const skills = useMemo(() => RECEPTIVE.filter((s) => s !== 'listening' || tts), [tts])
  const [stage, setStage] = useState<Stage>('receptive')
  const [skillIdx, setSkillIdx] = useState(0)
  const [count, setCount] = useState(0)
  const [rating, setRating] = useState(INITIAL_RATING)
  const [used, setUsed] = useState<Set<string>>(new Set())
  const [canDo, setCanDo] = useState<boolean[]>(SPEAKING_CAN_DO.map(() => false))
  const [readIdx, setReadIdx] = useState(0)
  const [stats, setStats] = useState({ answered: 0, correct: 0 })

  const skill = skills[skillIdx]
  const [itemId, setItemId] = useState(() => nextItem(skills[0], INITIAL_RATING, new Set())?.id)
  const item = stage === 'receptive' ? DIAGNOSTIC_BANK.find((i) => i.id === itemId) : undefined
  const totalSteps = skills.length * PER_SKILL + DIAGNOSTIC_WRITING.length + 1
  const doneSteps =
    stage === 'receptive' ? skillIdx * PER_SKILL + count : stage === 'writing' ? skills.length * PER_SKILL : totalSteps - 1

  async function finish() {
    setStage('saving')
    // Speaking: CEFR can-do self-assessment (conservative: highest consecutive level checked)
    let lvl = -1
    for (let i = 0; i < canDo.length; i++) {
      if (canDo[i]) lvl = i
      else break
    }
    const levelMap = [15, 28, 37, 48, 70]
    const speaking = lvl < 0 ? 12 : levelMap[lvl] - 3
    await setSelfAssessed('speaking', speaking)
    const sk = await getSkills()
    const ratings = Object.fromEntries(Object.values(sk).filter((s) => s.n > 0 || s.selfAssessed).map((s) => [s.skill, s.rating]))
    await db.diagnostics.add({ at: Date.now(), ratings, answered: stats.answered, correct: stats.correct })
    await updateProfile({ diagnosticDone: true })
    nav('/diagnostic/result', { replace: true })
  }

  return (
    <div className="py-4">
      <div className="mb-5 flex items-center gap-3">
        <span className="text-xs font-medium text-zinc-500">Diagnóstico</span>
        <ProgressBar value={doneSteps / totalSteps} className="flex-1" />
      </div>

      {stage === 'receptive' && item && (
        <Card>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
            {SKILL_LABEL[skill]} · {count + 1}/{PER_SKILL}
          </p>
          {item.skill === 'listening' && <ListeningStimulus key={item.id} item={item} />}
          {item.skill === 'reading' && item.stimulus && (
            <blockquote className="mb-5 rounded-xl bg-zinc-100 p-4 text-[0.9375rem] leading-relaxed dark:bg-zinc-800">{item.stimulus.text}</blockquote>
          )}
          <ExerciseView
            key={item.id}
            ex={item.q}
            onAnswer={(r) => {
              const d = LEVEL_DIFFICULTY[item.level]
              setRating((cur) => updateRating(cur, 0, d, r.correct ? 1 : 0, true))
              setStats((s) => ({ answered: s.answered + 1, correct: s.correct + (r.correct ? 1 : 0) }))
              void recordAttempt({
                skill: item.skill, itemId: item.id, difficulty: d, score: r.correct ? 1 : 0, correct: r.correct,
                ms: r.ms, source: 'diagnostic', tag: item.q.tag, given: r.given, expected: r.expected,
              })
            }}
            onNext={() => {
              const nextUsed = new Set(used).add(item.id)
              setUsed(nextUsed)
              if (count + 1 < PER_SKILL) {
                setCount(count + 1)
                setItemId(nextItem(skill, rating, nextUsed)?.id)
              } else if (skillIdx + 1 < skills.length) {
                setSkillIdx(skillIdx + 1)
                setCount(0)
                setRating(INITIAL_RATING)
                setItemId(nextItem(skills[skillIdx + 1], INITIAL_RATING, nextUsed)?.id)
              } else setStage('writing')
            }}
          />
          {!tts && skillIdx === 0 && count === 0 && (
            <div className="mt-4">
              <Notice tone="amber">Este dispositivo no tiene síntesis de voz: el listening no se puede evaluar y aparecerá como “Sin datos”.</Notice>
            </div>
          )}
        </Card>
      )}

      {stage === 'writing' && (
        <Card>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">Writing</p>
          <ExerciseRunner
            exercises={DIAGNOSTIC_WRITING}
            source="diagnostic"
            onFinish={(score) => {
              setStats((s) => ({ answered: s.answered + DIAGNOSTIC_WRITING.length, correct: s.correct + Math.round(score * DIAGNOSTIC_WRITING.length) }))
              setStage('speaking')
            }}
          />
        </Card>
      )}

      {stage === 'speaking' && (
        <Card>
          <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">Speaking · autoevaluación</p>
          <p className="mb-4 text-sm text-zinc-600 dark:text-zinc-400">
            Sin un profesor o IA no puedo medir tu conversación, así que usamos descriptores del MCER. Marca solo lo que puedes hacer hoy
            con seguridad. Lo ajustaremos con tus prácticas.
          </p>
          <div className="space-y-2">
            {SPEAKING_CAN_DO.map((c, i) => (
              <button
                key={i}
                onClick={() => setCanDo(canDo.map((v, j) => (j === i ? !v : v)))}
                className={cx(
                  'flex w-full items-start gap-3 rounded-xl p-3 text-left text-[0.9375rem] ring-1',
                  canDo[i] ? 'bg-accent-50 ring-accent-400 dark:bg-accent-500/10' : 'ring-zinc-200 dark:ring-zinc-700',
                )}
              >
                <span className={cx('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-xs', canDo[i] ? 'border-accent-600 bg-accent-600 text-white' : 'border-zinc-300 dark:border-zinc-600')}>
                  {canDo[i] ? '✓' : ''}
                </span>
                {c.text}
              </button>
            ))}
          </div>
          <Button full className="mt-4" onClick={() => (sttSupported() ? setStage('readaloud') : void finish())}>
            Continuar
          </Button>
        </Card>
      )}

      {stage === 'readaloud' && (
        <Card>
          <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-accent-600 dark:text-accent-400">
            Pronunciation · {readIdx + 1}/{DIAGNOSTIC_READ_ALOUD.length} (opcional)
          </p>
          <Shadow
            key={readIdx}
            text={DIAGNOSTIC_READ_ALOUD[readIdx].text}
            onDone={(score) => {
              if (score !== null) {
                const d = LEVEL_DIFFICULTY[DIAGNOSTIC_READ_ALOUD[readIdx].level]
                void recordAttempt({ skill: 'pronunciation', itemId: `dra${readIdx}`, difficulty: d, score, correct: score >= 0.8, source: 'diagnostic' })
              }
              if (readIdx + 1 < DIAGNOSTIC_READ_ALOUD.length) setReadIdx(readIdx + 1)
              else void finish()
            }}
          />
        </Card>
      )}

      {stage === 'saving' && <p className="py-10 text-center text-sm text-zinc-500">Calculando tu perfil…</p>}
    </div>
  )
}
