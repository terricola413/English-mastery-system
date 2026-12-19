import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ExerciseRunner } from '../components/activities/ExerciseRunner'
import { Badge, Button, Card, IdleBanner, Notice, PageHeader, cx } from '../components/ui'
import { EXERCISE_BY_ID } from '../content'
import { ERROR_TAGS } from '../content/errorTags'
import { GRAMMAR_BY_ID } from '../content/grammar'
import { db } from '../db/db'
import { recordContent } from '../db/repo'
import { createFreeSession } from '../db/sessions'
import { groupMistakes, practiceFor, trendOf, type MistakeGroup } from '../engine/mistakes'
import { formatMinutes } from '../engine/stats'
import { useStudyTimer } from '../hooks/useStudyTimer'

const BANK = [...EXERCISE_BY_ID.values()].map((v) => v.ex)
const practiceCount = (tag: string) => BANK.filter((e) => e.tag === tag).length

const TREND: Record<ReturnType<typeof trendOf>, { text: string; tone: 'green' | 'amber' | 'rose' | 'zinc' | 'accent' }> = {
  new: { text: 'Reciente', tone: 'amber' },
  better: { text: 'Mejorando', tone: 'green' },
  worse: { text: 'Aumentando', tone: 'rose' },
  same: { text: 'Igual', tone: 'amber' },
  quiet: { text: 'Sin errores en 14 días', tone: 'green' },
}

/** Where to go when a type of error has no exercise bank (listening, reading, vocabulary). */
function otherPractice(tag: string): { to: string; label: string } | null {
  if (tag.startsWith('listening')) return { to: '/library?tab=dictation', label: 'Practicar con dictados' }
  if (tag.startsWith('reading')) return { to: '/library?tab=reading', label: 'Practicar con una lectura' }
  if (tag === 'vocab_recall') return { to: '/review', label: 'Ir a mis repasos' }
  return null
}

function Group({ g, practiced }: { g: MistakeGroup; practiced?: number }) {
  const nav = useNavigate()
  const [open, setOpen] = useState(false)
  const t = TREND[trendOf(g)]
  const n = practiceCount(g.tag)
  const other = otherPractice(g.tag)
  const topic = g.topic ? GRAMMAR_BY_ID.get(g.topic) : undefined
  return (
    <Card className="p-0">
      <button className="w-full px-4 py-3 text-left" onClick={() => setOpen(!open)}>
        <div className="flex items-start justify-between gap-3">
          <span className="font-medium leading-snug">{g.label}</span>
          <span className="shrink-0 tabular-nums text-sm text-zinc-500">×{g.total}</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge tone={t.tone}>{t.text}</Badge>
          {g.recent > 0 && <span className="text-xs text-zinc-500">{g.recent} en las últimas 2 semanas</span>}
          {practiced !== undefined && <Badge tone={practiced >= 0.8 ? 'green' : 'zinc'}>Práctica {Math.round(practiced * 100)}%</Badge>}
          <span className="ml-auto text-xs text-zinc-400">{open ? '▲' : '▼'}</span>
        </div>
      </button>
      {open && (
        <div className="space-y-3 px-4 pb-4">
          {g.examples.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Tus errores</p>
              {g.examples.map((x, k) => (
                <div key={k} className="rounded-xl bg-zinc-50 p-2.5 text-sm dark:bg-zinc-800/50">
                  {x.given ? (
                    <p>
                      <span className="text-rose-600 line-through decoration-rose-400 dark:text-rose-400">{x.given}</span>
                      {' → '}
                      <strong className="text-emerald-700 dark:text-emerald-300">{x.expected}</strong>
                    </p>
                  ) : (
                    <p>
                      Sin respuesta → <strong className="text-emerald-700 dark:text-emerald-300">{x.expected}</strong>
                    </p>
                  )}
                  <p className="mt-0.5 text-[0.6875rem] text-zinc-400">{new Date(x.at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}</p>
                </div>
              ))}
            </div>
          )}
          <div className="flex flex-col gap-2">
            {n >= 3 && (
              <Button full onClick={() => nav(`/errors/${g.tag}`)}>
                Practicar este error ({Math.min(n, 6)} ejercicios)
              </Button>
            )}
            {topic && (
              <Button
                full
                variant="secondary"
                onClick={async () => {
                  const s = await createFreeSession('lesson', topic.id, 15)
                  nav(`/session/${s.id}`)
                }}
              >
                Repasar el tema: {topic.titleEs}
              </Button>
            )}
            {other && (
              <Button full variant="secondary" onClick={() => nav(other.to)}>
                {other.label}
              </Button>
            )}
          </div>
        </div>
      )}
    </Card>
  )
}

export default function Mistakes() {
  const errors = useLiveQuery(() => db.errors.toArray(), [])
  const practice = useLiveQuery(() => db.contentProgress.where('kind').equals('errors').toArray(), [])
  if (!errors) return null
  const groups = groupMistakes(errors)
  const pmap = new Map((practice ?? []).map((p) => [p.id.replace(/^err-/, ''), p.lastScore]))
  const active = groups.filter((g) => g.recent > 0)
  const quiet = groups.filter((g) => g.recent === 0)
  return (
    <div className="py-3">
      <Link to="/progress" className="text-sm text-zinc-500">
        ← Progreso
      </Link>
      <PageHeader title="Mis errores" subtitle="Tus fallos agrupados por tipo, para atacarlos uno por uno" />
      {groups.length === 0 ? (
        <Notice>Aún no hay errores registrados. Aparecerán aquí a medida que hagas sesiones y ejercicios.</Notice>
      ) : (
        <div className="space-y-2">
          <p className="text-sm text-zinc-500">
            Empieza por el primero: es el que más se repite últimamente. Toca un tipo para ver tus errores reales y practicarlo.
          </p>
          {active.map((g) => (
            <Group key={g.tag} g={g} practiced={pmap.get(g.tag)} />
          ))}
          {quiet.length > 0 && (
            <>
              <p className="pt-3 text-xs font-semibold uppercase tracking-wide text-zinc-500">Superados o sin errores recientes</p>
              {quiet.map((g) => (
                <Group key={g.tag} g={g} practiced={pmap.get(g.tag)} />
              ))}
            </>
          )}
        </div>
      )}
    </div>
  )
}

export function MistakePractice() {
  const { tag = '' } = useParams()
  const nav = useNavigate()
  const failed = useLiveQuery(() => db.errors.where('tag').equals(tag).toArray(), [tag])
  const [result, setResult] = useState<{ ok: number; n: number } | null>(null)
  const timer = useStudyTimer('errors', result === null)
  const set = useMemo(() => (failed ? practiceFor(tag, BANK, new Set(failed.map((f) => f.itemId))) : null), [failed === undefined, tag]) // eslint-disable-line react-hooks/exhaustive-deps
  const label = ERROR_TAGS[tag]?.label ?? tag
  if (!set) return null
  return (
    <div className="py-3">
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
        <div className="flex items-center justify-between">
          <Link to="/errors" className="text-sm text-zinc-500">
            ← Mis errores
          </Link>
          <span className={cx('text-xs tabular-nums', timer.idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
            {timer.idle ? '⏸ ' : ''}
            {formatMinutes(timer.seconds)}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium">{label}</p>
        {timer.idle && (
          <div className="mt-2">
            <IdleBanner minutes={timer.threshold / 60} />
          </div>
        )}
      </div>
      {set.length === 0 && <Notice>No hay ejercicios para este tipo de error.</Notice>}
      {set.length > 0 && !result && (
        <Card>
          <ExerciseRunner
            exercises={set}
            onFinish={async (score, res) => {
              await recordContent(`err-${tag}`, 'errors', score)
              setResult({ ok: res.filter((x) => x.r.correct).length, n: res.length })
            }}
          />
        </Card>
      )}
      {result && (
        <div className="space-y-4 py-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {result.ok}/{result.n} correctas
          </h1>
          <Notice tone={result.ok / result.n >= 0.8 ? 'accent' : 'amber'}>
            {result.ok / result.n >= 0.8
              ? 'Muy bien. Si este error deja de aparecer en tus sesiones, pasará a “Superados”.'
              : 'Todavía cuesta. Los ejercicios que fallaste se añadieron a tus repasos; vuelve a practicarlo en un par de días.'}
          </Notice>
          <Button full onClick={() => nav('/errors')}>
            Volver a Mis errores
          </Button>
        </div>
      )}
    </div>
  )
}
