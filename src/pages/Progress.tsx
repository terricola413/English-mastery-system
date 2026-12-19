import { useLiveQuery } from 'dexie-react-hooks'
import { Link } from 'react-router-dom'
import { BarChart, LineChart, type Series } from '../components/charts'
import { Badge, Card, PageHeader, ProgressBar, SectionTitle, Stat, cx } from '../components/ui'
import { tagLabel } from '../content/errorTags'
import { GRAMMAR_ROADMAP } from '../content/grammar'
import { GATE_SKILLS, PHASES } from '../content/phases'
import { SKILL_LABEL, SKILLS, type Skill } from '../content/types'
import { db } from '../db/db'
import { getProfile, getSkills } from '../db/repo'
import { confidence, ratingToLevel } from '../engine/rating'
import { cardStatus } from '../engine/srs'
import { addDays, dayKey, formatMinutes, secondsByDay, startOfWeek } from '../engine/stats'
import { overallLevel } from '../engine/summary'
import { examEligibility } from '../engine/exam'
import { BLOCK_LABEL } from './SessionRunner'
import { blockTitle } from './Today'

const COLORS: Record<Skill, string> = {
  listening: '#6366f1',
  reading: '#0ea5e9',
  vocabulary: '#10b981',
  grammar: '#f59e0b',
  writing: '#ec4899',
  speaking: '#8b5cf6',
  pronunciation: '#64748b',
}

export default function Progress() {
  const data = useLiveQuery(async () => {
    const now = Date.now()
    const [profile, skills, sessions, snapshots, cards, attempts, errors, topics, diagnostics] = await Promise.all([
      getProfile(),
      getSkills(),
      db.sessions.toArray(),
      db.skillSnapshots.toArray(),
      db.cards.toArray(),
      db.attempts.where('at').aboveOrEqual(now - 14 * 86_400_000).toArray(),
      db.errors.where('at').aboveOrEqual(now - 30 * 86_400_000).toArray(),
      db.topicProgress.toArray(),
      db.diagnostics.toArray(),
    ])
    const totalAttempts = await db.attempts.count()
    return { profile, skills, sessions, snapshots, cards, attempts, errors, topics, diagnostics, totalAttempts, now }
  }, [])
  if (!data) return null
  const { profile, skills, sessions, snapshots, cards, attempts, errors, topics, diagnostics, totalAttempts, now } = data

  const overall = overallLevel(skills)
  const phase = PHASES[profile.phase - 1]
  const nextPhase = PHASES[profile.phase]
  const byDay = secondsByDay(sessions)
  const totalSec = sessions.reduce((a, s) => a + s.activeSeconds, 0)
  const last14 = Array.from({ length: 14 }, (_, i) => addDays(now, i - 13)).map((d) => ({
    label: new Date(d).toLocaleDateString('es-CO', { weekday: 'narrow' }),
    value: Math.round((byDay.get(dayKey(d)) ?? 0) / 60),
  }))

  // Accuracy: last 7 days vs previous 7 (real graded answers only)
  const weekAgo = now - 7 * 86_400_000
  const acc = (xs: typeof attempts) => (xs.length ? xs.filter((a) => a.correct).length / xs.length : null)
  const accNow = acc(attempts.filter((a) => a.at >= weekAgo))
  const accPrev = acc(attempts.filter((a) => a.at < weekAgo))

  const cardCounts = { new: 0, learning: 0, due: 0, known: 0, mature: 0 }
  for (const c of cards) cardCounts[cardStatus(c, now)]++
  const words = cards.filter((c) => c.kind !== 'exercise')

  const snaps = [...snapshots].sort((a, b) => a.day.localeCompare(b.day)).slice(-60)
  const xs = snaps.map((s) => s.day)
  const series: Series[] = SKILLS.filter((s) => snaps.some((p) => p.ratings[s] !== undefined)).map((s) => ({
    name: SKILL_LABEL[s],
    color: COLORS[s],
    points: snaps.filter((p) => p.ratings[s] !== undefined).map((p) => ({ x: p.day, y: p.ratings[s]! })),
  }))

  const errByTag = new Map<string, number>()
  for (const e of errors) errByTag.set(e.tag, (errByTag.get(e.tag) ?? 0) + 1)
  const topicMap = new Map(topics.map((t) => [t.topicId, t]))

  // 5-week calendar
  const calStart = addDays(startOfWeek(now), -28)
  const calendar = Array.from({ length: 35 }, (_, i) => addDays(calStart, i))

  return (
    <div>
      <PageHeader title="Mi progreso" subtitle="Calculado solo con tus respuestas reales" right={overall && <Badge tone="accent">Nivel {overall.level}</Badge>} />

      <Link to="/report" className="mb-3 flex items-center justify-between rounded-2xl bg-accent-50 px-4 py-3 text-sm font-medium text-accent-700 dark:bg-accent-500/10 dark:text-accent-400">
        <span>📊 Informe semanal</span>
        <span>Ver →</span>
      </Link>
      <Link to="/writings" className="mb-3 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm font-medium ring-1 ring-zinc-200/70 dark:bg-zinc-900 dark:ring-zinc-800">
        <span>✍️ Mis textos</span>
        <span className="text-zinc-500">Ver →</span>
      </Link>

      <div className="grid grid-cols-2 gap-2">
        <Stat label="Tiempo total" value={formatMinutes(totalSec)} sub={`${sessions.length} sesiones`} />
        <Stat label="Respuestas calificadas" value={totalAttempts} sub={accNow !== null ? `Acierto 7 días: ${Math.round(accNow * 100)}%` : 'Sin datos esta semana'} />
        <Stat label="Palabras y expresiones" value={words.length} sub={`${words.filter((c) => c.interval >= 21).length} consolidadas`} />
        <Stat label="Pendientes de repaso" value={cardCounts.due + cardCounts.new} sub={`${cardCounts.learning} en aprendizaje`} />
      </div>
      {accNow !== null && accPrev !== null && (
        <p className="mt-2 text-xs text-zinc-500">
          Acierto semana anterior: {Math.round(accPrev * 100)}% → esta semana: {Math.round(accNow * 100)}%
        </p>
      )}

      <SectionTitle>Fase actual</SectionTitle>
      <Card>
        <p className="font-medium">
          Fase {phase.n} · {phase.title}
        </p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
          {phase.objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        {nextPhase && (
          <div className="mt-4 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Requisitos para la fase {nextPhase.n}</p>
            {GATE_SKILLS.map((s) => {
              const r = skills[s]
              const ok = r.n >= phase.minEvidence && r.rating >= phase.gate
              return (
                <div key={s} className="text-sm">
                  <div className="flex justify-between">
                    <span>{SKILL_LABEL[s]}</span>
                    <span className={cx('tabular-nums', ok ? 'text-emerald-600' : 'text-zinc-500')}>
                      {r.n > 0 ? ratingToLevel(r.rating) : '—'} · {r.n}/{phase.minEvidence} resp.
                    </span>
                  </div>
                  <ProgressBar value={Math.min(r.rating / phase.gate, r.n / phase.minEvidence)} tone={ok ? 'green' : 'accent'} className="mt-1" />
                </div>
              )
            })}
            <p className="pt-1 text-xs text-zinc-500">
              El paso de fase exige nivel y suficiente evidencia en cada habilidad, y después aprobar el examen de fase. Acumular lecciones no
              basta. {phase.estimate}
            </p>
            {(() => {
              const e = examEligibility(profile.phase, skills, profile.examAttempts ?? [])
              return (
                <Link
                  to="/exam"
                  className={cx(
                    'mt-2 flex items-center justify-between rounded-xl px-4 py-3 text-sm font-medium',
                    e.status === 'ready' ? 'bg-accent-600 text-white' : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300',
                  )}
                >
                  <span>
                    {e.status === 'ready'
                      ? `📝 Hacer el examen de fase ${nextPhase.n}`
                      : e.status === 'cooldown'
                        ? '📝 Examen: podrás repetirlo pronto'
                        : '🔒 Examen de fase (bloqueado)'}
                  </span>
                  <span>→</span>
                </Link>
              )
            })()}
          </div>
        )}
      </Card>

      <SectionTitle>Dominio por habilidad</SectionTitle>
      <Card className="space-y-3">
        {SKILLS.map((s) => {
          const r = skills[s]
          const has = r.n > 0 || r.selfAssessed
          return (
            <div key={s}>
              <div className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 font-medium">
                  <span className="h-2 w-2 rounded-full" style={{ background: COLORS[s] }} />
                  {SKILL_LABEL[s]}
                </span>
                <span className="text-zinc-500">
                  {has ? (
                    <>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100">{ratingToLevel(r.rating)}</span> ·{' '}
                      {r.selfAssessed ? 'autoevaluación' : `confianza ${confidence(r.n)} (${r.n})`}
                    </>
                  ) : (
                    'Sin datos'
                  )}
                </span>
              </div>
              <ProgressBar value={has ? r.rating / 100 : 0} className="mt-1.5" tone={has ? 'accent' : 'zinc'} />
            </div>
          )
        })}
        <p className="text-xs text-zinc-500">
          La barra es tu estimación en escala 0–100 (A2 ≈ 22–34, B1 ≈ 46–57, B2 ≈ 70–84). Solo sube con respuestas correctas a ítems de tu
          nivel o superior.
        </p>
      </Card>

      <SectionTitle>Evolución</SectionTitle>
      <Card>
        {xs.length >= 1 ? (
          <>
            <LineChart xs={xs} series={series} />
            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
              {series.map((s) => (
                <span key={s.name} className="flex items-center gap-1 text-xs text-zinc-500">
                  <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                  {s.name}
                </span>
              ))}
            </div>
          </>
        ) : (
          <p className="text-sm text-zinc-500">Aparecerá cuando tengas datos de varios días.</p>
        )}
      </Card>

      <SectionTitle>Minutos por día (14 días)</SectionTitle>
      <Card>
        <BarChart data={last14} goal={profile.dailyMinutes} />
        <p className="mt-1 text-xs text-zinc-500">Línea punteada: tu objetivo diario ({profile.dailyMinutes} min). Solo cuenta tiempo con la app visible.</p>
      </Card>

      <SectionTitle>Calendario</SectionTitle>
      <Card>
        <div className="grid grid-cols-7 gap-1.5">
          {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((d) => (
            <span key={d} className="text-center text-[0.625rem] text-zinc-400">
              {d}
            </span>
          ))}
          {calendar.map((d) => {
            const min = (byDay.get(dayKey(d)) ?? 0) / 60
            const ratio = min / profile.dailyMinutes
            return (
              <div
                key={d}
                title={`${dayKey(d)}: ${Math.round(min)} min`}
                className={cx(
                  'aspect-square rounded-md',
                  d > now ? 'bg-transparent' : min < 5 ? 'bg-zinc-100 dark:bg-zinc-800' : ratio < 0.5 ? 'bg-accent-100 dark:bg-accent-500/25' : ratio < 1 ? 'bg-accent-400' : 'bg-accent-600',
                )}
              />
            )
          })}
        </div>
      </Card>

      <SectionTitle>Vocabulario</SectionTitle>
      <Card className="grid grid-cols-5 gap-1 text-center">
        {(
          [
            ['Nuevas', cardCounts.new],
            ['Por repasar', cardCounts.due],
            ['Aprendiendo', cardCounts.learning],
            ['Conocidas', cardCounts.known],
            ['Consolidadas', cardCounts.mature],
          ] as const
        ).map(([l, v]) => (
          <div key={l}>
            <p className="text-lg font-semibold tabular-nums">{v}</p>
            <p className="text-[0.625rem] text-zinc-500">{l}</p>
          </div>
        ))}
      </Card>

      <SectionTitle>Gramática</SectionTitle>
      <Card className="space-y-2">
        {GRAMMAR_ROADMAP.map((g) => {
          const t = g.id ? topicMap.get(g.id) : undefined
          return (
            <div key={g.title} className="flex items-center justify-between text-sm">
              <span className={cx(!g.id && 'text-zinc-400')}>
                {g.title} <span className="text-xs text-zinc-400">{g.level}</span>
              </span>
              {!g.id ? (
                <Badge>Próximamente</Badge>
              ) : t?.mastered ? (
                <Badge tone="green">Superado {Math.round(t.bestScore * 100)}%</Badge>
              ) : t ? (
                <Badge tone="amber">En curso {Math.round(t.bestScore * 100)}%</Badge>
              ) : (
                <Badge>Pendiente</Badge>
              )}
            </div>
          )
        })}
      </Card>

      <SectionTitle>Errores frecuentes (30 días)</SectionTitle>
      <Card className="space-y-1.5">
        <Link to="/errors" className="mb-1 flex items-center justify-between text-sm font-medium text-accent-600 dark:text-accent-400">
          <span>📒 Mi cuaderno de errores</span>
          <span>Practicar →</span>
        </Link>
        {errByTag.size === 0 ? (
          <p className="text-sm text-zinc-500">Sin errores registrados todavía.</p>
        ) : (
          [...errByTag.entries()]
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8)
            .map(([tag, n]) => (
              <div key={tag} className="flex justify-between gap-3 text-sm">
                <span>{tagLabel(tag)}</span>
                <span className="tabular-nums text-zinc-500">×{n}</span>
              </div>
            ))
        )}
      </Card>

      <SectionTitle>Evaluaciones</SectionTitle>
      <Card className="space-y-2">
        {diagnostics.length === 0 && <p className="text-sm text-zinc-500">Sin evaluaciones.</p>}
        {diagnostics.map((d) => (
          <div key={d.id} className="text-sm">
            <p className="font-medium">Diagnóstico · {new Date(d.at).toLocaleDateString('es-CO')}</p>
            <p className="text-zinc-500">
              {d.correct}/{d.answered} correctas ·{' '}
              {Object.entries(d.ratings)
                .map(([s, r]) => `${SKILL_LABEL[s as Skill]} ${ratingToLevel(r!)}`)
                .join(' · ')}
            </p>
          </div>
        ))}
        <p className="text-xs text-zinc-500">El informe semanal y el examen de fase tienen su propio enlace en esta página.</p>
      </Card>

      <SectionTitle>Historial de sesiones</SectionTitle>
      <Card className="space-y-3">
        {sessions.length === 0 && <p className="text-sm text-zinc-500">Todavía no hay sesiones.</p>}
        {[...sessions]
          .sort((a, b) => b.startedAt - a.startedAt)
          .slice(0, 12)
          .map((s) => (
            <div key={s.id} className="text-sm">
              <div className="flex justify-between">
                <span className="font-medium">
                  {new Date(s.startedAt).toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' })}
                  {s.free && <span className="font-normal text-zinc-500"> · {s.kind === 'review' ? 'Repasos' : s.kind === 'exam' ? 'Examen de fase' : s.kind === 'pronunciation' ? 'Pronunciación' : s.kind === 'dictation' ? 'Dictado' : s.kind === 'errors' ? 'Mis errores' : s.kind === 'phrases' ? 'Frases' : s.kind === 'express' ? 'Sesión exprés' : s.kind === 'verbs' ? 'Verbos irregulares' : 'Biblioteca'}</span>}
                </span>
                <span className="text-zinc-500">{formatMinutes(s.activeSeconds)}</span>
              </div>
              <p className="text-xs text-zinc-500">
                {s.blocks
                  .filter((b) => b.status === 'done')
                  .map((b) => `${blockTitle(b) || BLOCK_LABEL[b.type]}${b.score !== undefined ? ` ${Math.round(b.score * 100)}%` : ''}`)
                  .join(' · ') || (s.kind ? 'Tiempo de estudio fuera de la sesión diaria' : 'Sin bloques completados')}
              </p>
            </div>
          ))}
      </Card>
    </div>
  )
}
