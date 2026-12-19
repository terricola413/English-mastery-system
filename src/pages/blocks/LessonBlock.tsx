import { useRef, useState } from 'react'
import type { ExerciseResult } from '../../components/activities/ExerciseView'
import { ExerciseRunner } from '../../components/activities/ExerciseRunner'
import { SpeakButton } from '../../components/activities/SpeakButton'
import { VocabCard } from '../../components/activities/VocabCard'
import { Badge, Button, Card, Notice, cx } from '../../components/ui'
import { tagLabel } from '../../content/errorTags'
import { GRAMMAR_BY_ID } from '../../content/grammar'
import type { Exercise } from '../../content/types'
import { VOCAB, VOCAB_BY_ID } from '../../content/vocab'
import { pickNewWords } from '../../engine/newWords'
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '../../db/db'
import { addVocabCard, getSkills, recordTopic } from '../../db/repo'
import type { BlockProps } from './types'

const STEPS = ['Objetivo y explicación', 'Ejemplos en contexto', 'Vocabulario nuevo', 'Comprensión', 'Práctica', 'Producción propia', 'Corrección', 'Evaluación final']
const PASS = 0.8
const NEW_WORDS = 4

export function LessonBlock({ block, sessionId, onComplete }: BlockProps) {
  const t = GRAMMAR_BY_ID.get(block.contentId!)!
  const [step, setStep] = useState(0)
  const [writing, setWriting] = useState('')
  const [checks, setChecks] = useState<boolean[]>(t.production.checklist.map(() => false))
  const [submitted, setSubmitted] = useState(false)
  const [finalScore, setFinalScore] = useState<number | null>(null)
  const practice = useRef<{ ex: Exercise; r: ExerciseResult }[]>([])
  const next = () => setStep((s) => s + 1)
  const topicVocab = t.vocabIds.map((id) => VOCAB_BY_ID.get(id)!).filter(Boolean)
  // Plus a few new words from the vocabulary bank (chosen once when the lesson opens)
  const extra = useLiveQuery(async () => {
    const [cards, skills] = await Promise.all([db.cards.toArray(), getSkills()])
    const known = new Set(cards.filter((c) => c.kind === 'vocab').map((c) => c.ref))
    return pickNewWords(VOCAB, known, skills.vocabulary.rating, NEW_WORDS, t.vocabIds)
  }, [t.id])
  const frozen = useRef<typeof topicVocab | null>(null)
  if (extra && !frozen.current) frozen.current = [...topicVocab, ...extra]
  const vocab = frozen.current ?? topicVocab

  return (
    <div className="space-y-4">
      <div>
        <div className="flex gap-1.5">
          <Badge tone="accent">{t.level}</Badge>
          <Badge>Grammar in context</Badge>
        </div>
        <h2 className="mt-2 text-xl font-semibold">{t.title}</h2>
        <p className="text-sm text-zinc-500">{t.titleEs}</p>
        <p className="mt-3 text-xs font-medium text-accent-600 dark:text-accent-400">
          Paso {step + 1}/{STEPS.length} · {STEPS[step]}
        </p>
      </div>

      {step === 0 && (
        <Card className="space-y-4">
          <Notice tone="accent">
            <span className="font-semibold">Objetivo:</span> {t.objective}
          </Notice>
          <div className="space-y-2 text-[0.9375rem] leading-relaxed">
            {t.explanation.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
          <div className="space-y-1.5">
            {t.structure.map((s) => (
              <div key={s.label} className="rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
                <p className="text-xs text-zinc-500">{s.label}</p>
                <p className="font-mono text-[0.8125rem]">{s.form}</p>
              </div>
            ))}
          </div>
          <Button full onClick={next}>
            Ver ejemplos
          </Button>
        </Card>
      )}

      {step === 1 && (
        <Card className="space-y-4">
          <div className="space-y-2">
            {t.examples.map((e) => (
              <div key={e.en} className="flex items-start gap-2 rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
                <div className="flex-1">
                  <p className="text-[0.9375rem] font-medium">{e.en}</p>
                  <p className="text-sm text-zinc-500">{e.es}</p>
                </div>
                <SpeakButton text={e.en} className="h-8 px-2" />
              </div>
            ))}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Cuándo se usa</p>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {t.usage.map((u) => (
                <Badge key={u}>{u}</Badge>
              ))}
            </div>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Errores comunes</p>
            <div className="mt-1.5 space-y-2">
              {t.commonErrors.map((c) => (
                <div key={c.wrong} className="rounded-lg p-3 ring-1 ring-zinc-200 dark:ring-zinc-800">
                  <p className="text-sm text-rose-600 line-through dark:text-rose-400">{c.wrong}</p>
                  <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{c.right}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">{c.why}</p>
                </div>
              ))}
            </div>
          </div>
          <Button full onClick={next}>
            Vocabulario del tema
          </Button>
        </Card>
      )}

      {step === 2 && (
        <div className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Vocabulario del tema y palabras nuevas para tu nivel. Entran a tu repaso espaciado al continuar. Lee los ejemplos en voz alta.
          </p>
          {vocab.map((v) => (
            <VocabCard key={v.id} v={v} />
          ))}
          <Button
            full
            onClick={async () => {
              for (const v of vocab) await addVocabCard(v.id)
              next()
            }}
          >
            Añadir a mis repasos y continuar
          </Button>
        </div>
      )}

      {step === 3 && (
        <Card>
          <ExerciseRunner exercises={t.comprehension} sessionId={sessionId} skillFor={() => 'grammar'} cardOnFail={false} onFinish={next} />
        </Card>
      )}

      {step === 4 && (
        <Card>
          <ExerciseRunner
            exercises={t.practice}
            sessionId={sessionId}
            onFinish={(_, results) => {
              practice.current = results
              next()
            }}
          />
        </Card>
      )}

      {step === 5 && (
        <Card className="space-y-3">
          <p className="text-[0.9375rem] font-medium">{t.production.promptEs}</p>
          <textarea
            value={writing}
            onChange={(e) => setWriting(e.target.value)}
            disabled={submitted}
            rows={5}
            autoCapitalize="sentences"
            className="w-full rounded-xl bg-white p-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
            placeholder="Escribe en inglés…"
          />
          {!submitted ? (
            <Button
              full
              disabled={writing.trim().split(/\s+/).length < 4}
              onClick={async () => {
                setSubmitted(true)
                await db.writings.add({ at: Date.now(), prompt: t.production.promptEs, text: writing, context: t.id })
              }}
            >
              Revisar mi texto
            </Button>
          ) : (
            <>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Revisa tu propio texto con esta lista (sin IA no puedo corregir texto libre automáticamente; tu texto queda guardado).
              </p>
              {t.production.checklist.map((c, i) => (
                <button
                  key={c}
                  onClick={() => setChecks(checks.map((v, j) => (j === i ? !v : v)))}
                  className={cx('flex w-full items-start gap-2 rounded-lg p-2.5 text-left text-sm ring-1', checks[i] ? 'bg-emerald-50 ring-emerald-300 dark:bg-emerald-500/10' : 'ring-zinc-200 dark:ring-zinc-700')}
                >
                  <span>{checks[i] ? '✓' : '○'}</span>
                  {c}
                </button>
              ))}
              <div className="rounded-lg bg-zinc-50 p-3 dark:bg-zinc-800/60">
                <p className="text-xs text-zinc-500">Un modelo posible (compáralo, no lo copies)</p>
                <p className="mt-1 text-[0.9375rem]">{t.production.model}</p>
              </div>
              <Button full onClick={next}>
                Continuar
              </Button>
            </>
          )}
          {!submitted && (
            <button className="w-full text-center text-sm text-zinc-500 underline" onClick={next}>
              Saltar producción
            </button>
          )}
        </Card>
      )}

      {step === 6 && (
        <Card className="space-y-3">
          {practice.current.filter((p) => !p.r.correct).length === 0 ? (
            <Notice tone="accent">No tuviste errores en la práctica. ¡Buen trabajo! Vamos a la evaluación.</Notice>
          ) : (
            <>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Tus errores en la práctica. Ya están en tu repaso y registrados para personalizar tus próximas sesiones.
              </p>
              {practice.current
                .filter((p) => !p.r.correct)
                .map(({ ex, r }) => (
                  <div key={ex.id} className="rounded-lg p-3 ring-1 ring-zinc-200 dark:ring-zinc-800">
                    {r.given && <p className="text-sm text-rose-600 line-through dark:text-rose-400">{r.given}</p>}
                    <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">{r.expected}</p>
                    <p className="mt-0.5 text-xs text-zinc-500">{ex.explain}</p>
                    {ex.tag && <p className="mt-1 text-[0.6875rem] text-zinc-400">{tagLabel(ex.tag)}</p>}
                  </div>
                ))}
            </>
          )}
          <Button full onClick={next}>
            Evaluación final
          </Button>
        </Card>
      )}

      {step === 7 && finalScore === null && (
        <Card>
          <p className="mb-3 text-sm text-zinc-600 dark:text-zinc-400">Necesitas 80% para dar el tema por superado.</p>
          <ExerciseRunner
            exercises={t.check}
            sessionId={sessionId}
            onFinish={async (s) => {
              await recordTopic(t.id, s)
              setFinalScore(s)
            }}
          />
        </Card>
      )}

      {step === 7 && finalScore !== null && (
        <Card className="space-y-3 text-center">
          <p className="text-4xl font-semibold tabular-nums">{Math.round(finalScore * 100)}%</p>
          <p className="font-medium">{finalScore >= PASS ? 'Tema superado' : 'Todavía no'}</p>
          <p className="text-sm text-zinc-500">
            {finalScore >= PASS
              ? 'Seguirá apareciendo en repasos espaciados para que no se olvide.'
              : 'Volverás a este tema en una próxima sesión. Tus errores ya están en el repaso.'}
          </p>
          <Button full onClick={() => onComplete({ score: finalScore, summary: `${t.title}: evaluación ${Math.round(finalScore * 100)}%` })}>
            Continuar
          </Button>
        </Card>
      )}
    </div>
  )
}
