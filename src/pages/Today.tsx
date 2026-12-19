import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Notice, PageHeader, ProgressBar, SectionTitle, cx } from '../components/ui'
import { GRAMMAR_BY_ID } from '../content/grammar'
import { LISTENING_BY_ID } from '../content/listening'
import { READING_BY_ID } from '../content/reading'
import { db, type PlannedBlock } from '../db/db'
import { dueCards, getProfile, getSkills } from '../db/repo'
import { buildPlan, createSession, openSessionToday } from '../db/sessions'
import { overallLevel } from '../engine/summary'
import { examEligibility } from '../engine/exam'
import { addDays, bestStreak, dayKey, formatMinutes, nextMilestone, secondsByDay, startOfDay, startOfWeek, streak, STREAK_MILESTONES, STREAK_MIN_SECONDS, weekGoal } from '../engine/stats'
import { BLOCK_LABEL } from './SessionRunner'

const DURATIONS = [20, 30, 45, 60, 90]

export function blockTitle(b: PlannedBlock): string {
  if (b.type === 'listening') return LISTENING_BY_ID.get(b.contentId!)?.title ?? ''
  if (b.type === 'reading') return READING_BY_ID.get(b.contentId!)?.title ?? ''
  if (b.type === 'lesson' || b.type === 'speaking' || b.type === 'writing') return GRAMMAR_BY_ID.get(b.contentId!)?.title ?? ''
  return ''
}

function isIosSafariNotInstalled() {
  const ua = navigator.userAgent
  const ios = /iPhone|iPad|iPod/.test(ua)
  const standalone = (navigator as unknown as { standalone?: boolean }).standalone || window.matchMedia('(display-mode: standalone)').matches
  return ios && !standalone
}

export default function Today() {
  const nav = useNavigate()
  const [minutes, setMinutes] = useState<number | null>(null)
  const data = useLiveQuery(async () => {
    const profile = await getProfile()
    const m = minutes ?? profile.dailyMinutes
    const [skills, due, open, sessions, plan] = await Promise.all([getSkills(), dueCards(), openSessionToday(), db.sessions.toArray(), buildPlan(m)])
    return { profile, skills, due: due.length, open, sessions, plan, m }
  }, [minutes])
  if (!data) return null
  const { profile, skills, due, open, sessions, plan, m } = data
  const byDay = secondsByDay(sessions)
  const todaySec = byDay.get(dayKey()) ?? 0
  const st = streak(byDay)
  const best = Math.max(bestStreak(byDay), st)
  const goal = weekGoal(byDay, profile.weeklyDaysGoal, profile.dailyMinutes)
  const todayCounts = todaySec >= STREAK_MIN_SECONDS
  const streakMsg =
    st > 0 && !todayCounts
      ? { tone: 'amber' as const, text: `🔥 Estudia ${Math.max(1, Math.ceil((STREAK_MIN_SECONDS - todaySec) / 60))} min más hoy para mantener tu racha de ${st} ${st === 1 ? 'día' : 'días'}.` }
      : todayCounts && STREAK_MILESTONES.includes(st)
        ? { tone: 'accent' as const, text: `🎉 ¡${st} días seguidos! Próxima meta: ${nextMilestone(st)} días.` }
        : null
  const overall = overallLevel(skills)
  const weekStart = startOfWeek(Date.now())
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const daysThisWeek = week.filter((d) => (byDay.get(dayKey(d)) ?? 0) >= STREAK_MIN_SECONDS).length
  const weekSec = week.reduce((a, d) => a + (byDay.get(dayKey(d)) ?? 0), 0)
  const doneToday = sessions.some((s) => s.endedAt && !s.free && s.startedAt >= startOfDay(Date.now()))
  const backupDue = !profile.lastBackupAt || Date.now() - profile.lastBackupAt > 7 * 86_400_000
  const hasData = sessions.length > 0
  const prevWeekStart = addDays(weekStart, -7)
  const prevWeekActive = sessions.some((s) => s.startedAt >= prevWeekStart && s.startedAt < weekStart && s.activeSeconds > 0)
  const examReady = examEligibility(profile.phase, skills, profile.examAttempts ?? []).status === 'ready'
  const reportReady = prevWeekActive && profile.lastReportSeen !== dayKey(prevWeekStart)

  return (
    <div>
      <PageHeader
        title="Hoy"
        subtitle={new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' })}
        right={overall && <Badge tone="accent">Nivel {overall.level}</Badge>}
      />

      <div className="grid grid-cols-3 gap-2">
        <Card className="p-3">
          <p className="text-xs text-zinc-500">Hoy</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">{Math.round(todaySec / 60)}<span className="text-sm font-normal text-zinc-500">/{profile.dailyMinutes} min</span></p>
          <ProgressBar value={todaySec / 60 / profile.dailyMinutes} className="mt-2" />
        </Card>
        <Card className="p-3">
          <p className="text-xs text-zinc-500">Racha</p>
          <p className="mt-1 text-lg font-semibold tabular-nums">
            {st > 0 && todayCounts ? '🔥 ' : ''}
            {st} <span className="text-sm font-normal text-zinc-500">{st === 1 ? 'día' : 'días'}</span>
          </p>
          <p className="mt-1 text-[0.6875rem] text-zinc-500">{best > st ? `Récord: ${best}` : st > 0 ? `Meta: ${nextMilestone(st)}` : 'Mín. 5 min/día'}</p>
        </Card>
        <Link to="/review">
          <Card className="h-full p-3">
            <p className="text-xs text-zinc-500">Repasos</p>
            <p className={cx('mt-1 text-lg font-semibold tabular-nums', due > 0 && 'text-accent-600 dark:text-accent-400')}>{due}</p>
          </Card>
        </Link>
      </div>

      {streakMsg && (
        <div className="mt-3">
          <Notice tone={streakMsg.tone}>{streakMsg.text}</Notice>
        </div>
      )}
      {examReady && (
        <Link to="/exam" className="mt-3 flex items-center justify-between rounded-2xl bg-accent-600 px-4 py-3 text-sm font-medium text-white">
          <span>📝 Ya puedes hacer el examen de fase {profile.phase + 1}</span>
          <span>→</span>
        </Link>
      )}
      {reportReady && (
        <Link to="/report?week=prev" className="mt-3 flex items-center justify-between rounded-2xl bg-accent-50 px-4 py-3 text-sm font-medium text-accent-700 dark:bg-accent-500/10 dark:text-accent-400">
          <span>📊 Tu informe de la semana pasada está listo</span>
          <span>Ver →</span>
        </Link>
      )}

      <SectionTitle>Sesión de hoy</SectionTitle>
      {open ? (
        <Card>
          <p className="font-medium">Tienes una sesión en curso</p>
          <p className="text-sm text-zinc-500">
            Bloque {Math.min(open.current + 1, open.blocks.length)} de {open.blocks.length} · {formatMinutes(open.activeSeconds)} estudiados
          </p>
          <Button full className="mt-3" onClick={() => nav(`/session/${open.id}`)}>
            Continuar
          </Button>
        </Card>
      ) : (
        <Card>
          {doneToday && (
            <div className="mb-3">
              <Notice tone="accent">Ya completaste una sesión hoy. Puedes hacer otra corta si quieres.</Notice>
            </div>
          )}
          <div className="mb-3 flex gap-1.5">
            {DURATIONS.map((d) => (
              <button
                key={d}
                onClick={() => setMinutes(d)}
                className={cx('h-8 flex-1 rounded-lg text-sm ring-1', m === d ? 'bg-accent-600 text-white ring-accent-600' : 'ring-zinc-200 dark:ring-zinc-700')}
              >
                {d}′
              </button>
            ))}
          </div>
          <ol className="space-y-2.5">
            {plan.map((b, i) => (
              <li key={i} className="flex gap-3">
                <span className="mt-0.5 w-10 shrink-0 text-right text-xs tabular-nums text-zinc-400">{b.minutes}′</span>
                <div className="min-w-0">
                  <p className="text-sm font-medium">
                    {BLOCK_LABEL[b.type]}
                    {blockTitle(b) && <span className="font-normal text-zinc-500"> · {blockTitle(b)}</span>}
                  </p>
                  <p className="text-xs text-zinc-500">{b.reason}</p>
                </div>
              </li>
            ))}
          </ol>
          <Button
            full
            className="mt-4"
            onClick={async () => {
              const s = await createSession(m)
              nav(`/session/${s.id}`)
            }}
          >
            Empezar sesión de {m} min
          </Button>
        </Card>
      )}
      <Link
        to="/express"
        className="mt-2 flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-sm ring-1 ring-zinc-200/70 dark:bg-zinc-900 dark:ring-zinc-800"
      >
        <span>
          <span className="font-medium">⚡ ¿Poco tiempo hoy? Sesión exprés</span>
          <span className="block text-xs text-zinc-500">5 minutos: repasos, frase del día y un ejercicio. Cuenta para tu racha.</span>
        </span>
        <span className="text-zinc-500">→</span>
      </Link>

      <SectionTitle>Esta semana</SectionTitle>
      <Card>
        <div className="flex justify-between">
          {week.map((d) => {
            const sec = byDay.get(dayKey(d)) ?? 0
            const isToday = dayKey(d) === dayKey()
            return (
              <div key={d} className="flex flex-col items-center gap-1.5">
                <span className={cx('text-[0.6875rem]', isToday ? 'font-semibold text-accent-600' : 'text-zinc-400')}>
                  {new Date(d).toLocaleDateString('es-CO', { weekday: 'narrow' })}
                </span>
                <span
                  className={cx(
                    'h-8 w-8 rounded-full text-center text-[0.6875rem] leading-8',
                    sec >= profile.dailyMinutes * 60 ? 'bg-accent-600 text-white' : sec >= STREAK_MIN_SECONDS ? 'bg-accent-100 text-accent-700 dark:bg-accent-500/20 dark:text-accent-400' : 'bg-zinc-100 text-zinc-400 dark:bg-zinc-800',
                  )}
                >
                  {sec >= 60 ? Math.round(sec / 60) : ''}
                </span>
              </div>
            )
          })}
        </div>
        <div className="mt-4 flex items-center justify-between text-sm">
          <span>Meta semanal: días</span>
          <span className="tabular-nums text-zinc-500">
            {daysThisWeek}/{profile.weeklyDaysGoal}
          </span>
        </div>
        <ProgressBar value={daysThisWeek / profile.weeklyDaysGoal} className="mt-1.5" tone="green" />
        <div className="mt-3 flex items-center justify-between text-sm">
          <span>Meta semanal: minutos</span>
          <span className="tabular-nums text-zinc-500">
            {formatMinutes(weekSec)} / {formatMinutes(goal.minutesGoal * 60)}
          </span>
        </div>
        <ProgressBar value={goal.minutesDone / goal.minutesGoal} className="mt-1.5" tone="green" />
        <p className="mt-3 text-xs text-zinc-500">
          {goal.status === 'done'
            ? '✅ ¡Meta de la semana cumplida! Lo que estudies de más suma igual.'
            : goal.status === 'out_of_reach'
              ? `Esta semana ya no alcanzas los ${goal.daysGoal} días, pero cada día cuenta: suma todos los que puedas.`
              : goal.status === 'tight'
                ? `Te faltan ${goal.daysGoal - goal.daysDone} ${goal.daysGoal - goal.daysDone === 1 ? 'día' : 'días'} y quedan justo ${goal.daysLeft}: no puedes saltarte ninguno.`
                : goal.daysDone >= goal.daysGoal
                  ? `Días cumplidos. Te faltan ${formatMinutes(Math.max(0, goal.minutesGoal - goal.minutesDone) * 60)} para la meta de minutos.`
                  : `Te faltan ${goal.daysGoal - goal.daysDone} ${goal.daysGoal - goal.daysDone === 1 ? 'día' : 'días'} y ${formatMinutes(Math.max(0, goal.minutesGoal - goal.minutesDone) * 60)}. Quedan ${goal.daysLeft} días en la semana.`}{' '}
          Un día cuenta desde 5 min de estudio activo. Cambia la meta en Ajustes.
        </p>
      </Card>

      {(hasData && backupDue) || isIosSafariNotInstalled() ? <SectionTitle>Protege tu progreso</SectionTitle> : null}
      <div className="space-y-2">
        {hasData && backupDue && (
          <Notice tone="amber">
            {profile.lastBackupAt ? 'Tu última copia de seguridad tiene más de 7 días.' : 'Aún no has hecho una copia de seguridad.'}{' '}
            <Link to="/settings" className="font-medium underline">
              Hacer copia
            </Link>
          </Notice>
        )}
        {isIosSafariNotInstalled() && (
          <Notice>
            En iPhone, instala la app para que Safari no borre tus datos: botón Compartir → “Añadir a pantalla de inicio”.
          </Notice>
        )}
      </div>
    </div>
  )
}
