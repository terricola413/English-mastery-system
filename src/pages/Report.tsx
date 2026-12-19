import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { BarChart } from '../components/charts'
import { Badge, Button, Card, Notice, SectionTitle, Stat } from '../components/ui'
import { SKILL_LABEL } from '../content/types'
import { db } from '../db/db'
import { getProfile, updateProfile } from '../db/repo'
import { addDays, dayKey, formatMinutes, startOfWeek } from '../engine/stats'
import { buildWeeklyReport, reportToText } from '../engine/weekly'

const fmtDay = (t: number) => new Date(t).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })

export default function Report() {
  const [params] = useSearchParams()
  const [offset, setOffset] = useState(params.get('week') === 'prev' ? 1 : 0)
  const [copied, setCopied] = useState(false)
  const weekStart = addDays(startOfWeek(Date.now()), -7 * offset)

  const data = useLiveQuery(async () => {
    const from = addDays(weekStart, -7)
    const [profile, sessions, attempts, errors, snapshots, cards, reviews, topics, content] = await Promise.all([
      getProfile(),
      db.sessions.where('startedAt').aboveOrEqual(from).toArray(),
      db.attempts.where('at').aboveOrEqual(weekStart).toArray(),
      db.errors.where('at').aboveOrEqual(from).toArray(),
      db.skillSnapshots.toArray(),
      db.cards.toArray(),
      db.reviews.where('at').aboveOrEqual(weekStart).toArray(),
      db.topicProgress.toArray(),
      db.contentProgress.toArray(),
    ])
    const first = (await db.sessions.orderBy('startedAt').first())?.startedAt ?? Date.now()
    const report = buildWeeklyReport({
      weekStart,
      dailyMinutes: profile.dailyMinutes,
      weeklyDaysGoal: profile.weeklyDaysGoal,
      sessions,
      attempts,
      errors,
      snapshots,
      cards,
      reviews,
      topics,
      content,
    })
    return { report, profile, firstWeek: startOfWeek(first) }
  }, [weekStart])

  // Mark last week's report as seen once it has been opened.
  const prevKey = dayKey(addDays(startOfWeek(Date.now()), -7))
  useEffect(() => {
    if (offset === 1 && data && data.profile.lastReportSeen !== prevKey) void updateProfile({ lastReportSeen: prevKey })
  }, [offset, data, prevKey])

  if (!data) return null
  const { report: r, firstWeek } = data
  const current = offset === 0
  const canGoBack = weekStart > firstWeek
  const diff = r.totalSeconds - r.prevTotalSeconds

  return (
    <div className="py-3">
      <div className="mb-1 flex items-center justify-between pt-2">
        <Link to="/progress" className="text-sm text-zinc-500">
          ← Progreso
        </Link>
      </div>
      <h1 className="text-2xl font-semibold tracking-tight">Informe semanal</h1>
      <div className="mt-2 flex items-center justify-between">
        <button
          className="h-9 rounded-full px-3 text-sm ring-1 ring-zinc-200 disabled:opacity-30 dark:ring-zinc-700"
          disabled={!canGoBack}
          onClick={() => setOffset(offset + 1)}
          aria-label="Semana anterior"
        >
          ←
        </button>
        <p className="text-sm font-medium">
          {fmtDay(r.weekStart)} – {fmtDay(addDays(r.weekEnd, -1))}
          {current && <span className="font-normal text-zinc-500"> · en curso</span>}
        </p>
        <button
          className="h-9 rounded-full px-3 text-sm ring-1 ring-zinc-200 disabled:opacity-30 dark:ring-zinc-700"
          disabled={current}
          onClick={() => setOffset(offset - 1)}
          aria-label="Semana siguiente"
        >
          →
        </button>
      </div>

      {r.empty ? (
        <div className="mt-4">
          <Notice>No hay estudio registrado en esta semana.</Notice>
        </div>
      ) : (
        <>
          <div className="mt-4 grid grid-cols-2 gap-2">
            <Stat
              label="Tiempo de estudio"
              value={formatMinutes(r.totalSeconds)}
              sub={
                r.prevTotalSeconds > 0
                  ? `${diff >= 0 ? '+' : '−'}${formatMinutes(Math.abs(diff))} vs semana anterior`
                  : `Meta: ${r.minutesGoal} min`
              }
            />
            <Stat label="Días estudiados" value={`${r.daysStudied}/${r.daysGoal}`} sub={r.daysStudied >= r.daysGoal ? 'Objetivo cumplido' : 'Mínimo 5 min por día'} />
            <Stat label="Respuestas" value={r.answers} sub={r.accuracy !== null ? `${Math.round(r.accuracy * 100)}% de aciertos` : 'Sin respuestas'} />
            <Stat label="Palabras nuevas" value={r.newWords} sub={`${r.reviews} repasos${r.reviewAccuracy !== null ? ` · ${Math.round(r.reviewAccuracy * 100)}% bien` : ''}`} />
          </div>

          <SectionTitle>Minutos por día</SectionTitle>
          <Card>
            <BarChart data={r.days.map((d) => ({ label: d.label, value: Math.round(d.seconds / 60) }))} goal={data.profile.dailyMinutes} />
            <p className="mt-1 text-xs text-zinc-500">La línea amarilla es tu meta diaria ({data.profile.dailyMinutes} min).</p>
          </Card>

          {r.skillChanges.length > 0 && (
            <>
              <SectionTitle>Nivel por habilidad</SectionTitle>
              <Card className="space-y-2">
                {r.skillChanges.map((c) => {
                  const delta = c.before !== null && c.after !== null ? c.after - c.before : null
                  return (
                    <div key={c.skill} className="flex items-center justify-between text-sm">
                      <span>{SKILL_LABEL[c.skill]}</span>
                      <span className="flex items-center gap-2">
                        <span className="tabular-nums text-zinc-500">
                          {c.levelBefore && c.levelBefore !== c.levelAfter ? `${c.levelBefore} → ` : ''}
                          {c.levelAfter}
                        </span>
                        {delta === null ? (
                          <Badge tone="accent">Nuevo</Badge>
                        ) : Math.abs(delta) < 0.5 ? (
                          <Badge>=</Badge>
                        ) : (
                          <Badge tone={delta > 0 ? 'green' : 'rose'}>
                            {delta > 0 ? '+' : '−'}
                            {Math.abs(delta).toFixed(1)}
                          </Badge>
                        )}
                      </span>
                    </div>
                  )
                })}
                <p className="pt-1 text-xs text-zinc-500">Puntos en la escala 0–100 de la app, calculados con tus respuestas.</p>
              </Card>
            </>
          )}

          {r.bySkill.length > 0 && (
            <>
              <SectionTitle>Aciertos por habilidad</SectionTitle>
              <Card className="space-y-2">
                {r.bySkill.map((s) => (
                  <div key={s.skill} className="flex justify-between text-sm">
                    <span>{SKILL_LABEL[s.skill]}</span>
                    <span className="tabular-nums text-zinc-500">
                      {Math.round(s.accuracy * 100)}% · {s.answers} resp.
                    </span>
                  </div>
                ))}
              </Card>
            </>
          )}

          <SectionTitle>Lo que hiciste</SectionTitle>
          <Card className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Audios escuchados</span>
              <span className="tabular-nums">{r.listened}</span>
            </div>
            <div className="flex justify-between">
              <span>Lecturas</span>
              <span className="tabular-nums">{r.read}</span>
            </div>
            {r.dictations > 0 && (
              <div className="flex justify-between">
                <span>Dictados</span>
                <span className="tabular-nums">{r.dictations}</span>
              </div>
            )}
            {r.sounds > 0 && (
              <div className="flex justify-between">
                <span>Sonidos de pronunciación</span>
                <span className="tabular-nums">{r.sounds}</span>
              </div>
            )}
            {r.topics.map((t) => (
              <div key={t.id} className="flex justify-between">
                <span>Gramática: {t.title}</span>
                <Badge tone={t.mastered ? 'green' : 'amber'}>{t.mastered ? 'Superado' : `${Math.round(t.bestScore * 100)}%`}</Badge>
              </div>
            ))}
          </Card>

          {(r.topErrors.length > 0 || r.improvedErrors.length > 0) && (
            <>
              <SectionTitle>Errores</SectionTitle>
              <Card className="space-y-1.5 text-sm">
                {r.topErrors.map((e) => (
                  <div key={e.tag} className="flex justify-between gap-3">
                    <span>{e.label}</span>
                    <span className="shrink-0 tabular-nums text-zinc-500">
                      ×{e.count}
                      {e.prev > 0 && <span className="text-xs"> (antes ×{e.prev})</span>}
                    </span>
                  </div>
                ))}
                {r.improvedErrors.map((e) => (
                  <p key={e.tag} className="text-emerald-600 dark:text-emerald-400">
                    ✓ Mejoraste: {e.label} (de ×{e.prev} a ×{e.now})
                  </p>
                ))}
                <Link to="/errors" className="block pt-1 font-medium text-accent-600 dark:text-accent-400">
                  Practicar mis errores →
                </Link>
              </Card>
            </>
          )}
        </>
      )}

      <SectionTitle>{current ? 'Recomendaciones' : 'Recomendaciones para la semana siguiente'}</SectionTitle>
      <Card className="space-y-2">
        {r.recommendations.map((x, i) => (
          <p key={i} className="text-sm">
            • {x}
          </p>
        ))}
        <p className="pt-1 text-xs text-zinc-500">Generadas con reglas a partir de tus datos, sin IA.</p>
      </Card>

      {!r.empty && (
        <Button
          full
          variant="secondary"
          className="mt-4"
          onClick={async () => {
            const text = reportToText(r, formatMinutes)
            try {
              await navigator.clipboard.writeText(text)
              setCopied(true)
              setTimeout(() => setCopied(false), 2500)
            } catch {
              window.prompt('Copia el informe:', text)
            }
          }}
        >
          {copied ? '✓ Copiado' : 'Copiar resumen como texto'}
        </Button>
      )}
    </div>
  )
}
