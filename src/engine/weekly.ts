import { ERROR_TAGS, tagLabel } from '../content/errorTags'
import { GRAMMAR_BY_ID } from '../content/grammar'
import { SKILL_LABEL, type Skill } from '../content/types'
import { ratingToLevel, type LevelLabel } from './rating'
import { addDays, dayKey, STREAK_MIN_SECONDS } from './stats'

/** Inputs are plain rows so the report can be computed and tested without the database. */
export interface WeeklyInput {
  weekStart: number
  dailyMinutes: number
  weeklyDaysGoal: number
  sessions: { startedAt: number; activeSeconds: number }[]
  attempts: { at: number; skill: Skill; correct: boolean; source: string }[]
  errors: { at: number; tag: string }[]
  snapshots: { day: string; ratings: Partial<Record<Skill, number>> }[]
  cards: { kind: string; createdAt: number }[]
  reviews: { at: number; correct: boolean }[]
  topics: { topicId: string; lastAt: number; bestScore: number; mastered: boolean }[]
  content: { id: string; kind: 'listening' | 'reading' | 'pronunciation' | 'dictation' | 'errors' | 'phrases' | 'verbs'; lastAt: number; lastScore: number }[]
}

export interface SkillChange {
  skill: Skill
  before: number | null
  after: number | null
  levelBefore: LevelLabel | null
  levelAfter: LevelLabel | null
}

export interface WeeklyReport {
  weekStart: number
  weekEnd: number
  days: { key: string; label: string; seconds: number }[]
  totalSeconds: number
  prevTotalSeconds: number
  daysStudied: number
  daysGoal: number
  minutesGoal: number
  answers: number
  accuracy: number | null
  bySkill: { skill: Skill; answers: number; accuracy: number }[]
  skillChanges: SkillChange[]
  newWords: number
  reviews: number
  reviewAccuracy: number | null
  topics: { id: string; title: string; bestScore: number; mastered: boolean }[]
  listened: number
  read: number
  sounds: number
  dictations: number
  topErrors: { tag: string; label: string; count: number; prev: number }[]
  improvedErrors: { tag: string; label: string; prev: number; now: number }[]
  recommendations: string[]
  empty: boolean
}

const DAY_LABEL = ['L', 'M', 'X', 'J', 'V', 'S', 'D']
const REPORT_SKILLS: Skill[] = ['listening', 'reading', 'vocabulary', 'grammar', 'writing', 'speaking', 'pronunciation']

const inRange = (t: number, a: number, b: number) => t >= a && t < b
const pct = (n: number, d: number) => (d ? n / d : null)

/** Latest snapshot rating for a skill on or before the given day key. */
function ratingAt(snapshots: WeeklyInput['snapshots'], skill: Skill, beforeKey: string, inclusive: boolean): number | null {
  let best: { day: string; v: number } | null = null
  for (const s of snapshots) {
    const ok = inclusive ? s.day <= beforeKey : s.day < beforeKey
    const v = s.ratings[skill]
    if (ok && v !== undefined && (!best || s.day > best.day)) best = { day: s.day, v }
  }
  return best?.v ?? null
}

export function buildWeeklyReport(input: WeeklyInput): WeeklyReport {
  const start = input.weekStart
  const end = addDays(start, 7)
  const prevStart = addDays(start, -7)

  const dayMap = new Map<string, number>()
  let prevTotal = 0
  for (const s of input.sessions) {
    if (inRange(s.startedAt, start, end)) dayMap.set(dayKey(s.startedAt), (dayMap.get(dayKey(s.startedAt)) ?? 0) + s.activeSeconds)
    else if (inRange(s.startedAt, prevStart, start)) prevTotal += s.activeSeconds
  }
  const days = Array.from({ length: 7 }, (_, i) => {
    const t = addDays(start, i)
    return { key: dayKey(t), label: DAY_LABEL[i], seconds: dayMap.get(dayKey(t)) ?? 0 }
  })
  const totalSeconds = days.reduce((a, d) => a + d.seconds, 0)
  const daysStudied = days.filter((d) => d.seconds >= STREAK_MIN_SECONDS).length

  const atts = input.attempts.filter((a) => inRange(a.at, start, end) && a.source !== 'diagnostic')
  const correct = atts.filter((a) => a.correct).length
  const bySkillMap = new Map<Skill, { n: number; c: number }>()
  for (const a of atts) {
    const r = bySkillMap.get(a.skill) ?? { n: 0, c: 0 }
    r.n++
    if (a.correct) r.c++
    bySkillMap.set(a.skill, r)
  }
  const bySkill = [...bySkillMap.entries()]
    .map(([skill, r]) => ({ skill, answers: r.n, accuracy: r.c / r.n }))
    .sort((a, b) => b.answers - a.answers)

  const startKey = dayKey(start)
  const lastKey = dayKey(addDays(end, -1))
  const skillChanges: SkillChange[] = REPORT_SKILLS.map((skill) => {
    const before = ratingAt(input.snapshots, skill, startKey, false)
    const after = ratingAt(input.snapshots, skill, lastKey, true)
    return {
      skill,
      before,
      after,
      levelBefore: before === null ? null : ratingToLevel(before),
      levelAfter: after === null ? null : ratingToLevel(after),
    }
  }).filter((c) => c.after !== null)

  const newWords = input.cards.filter((c) => c.kind === 'vocab' && inRange(c.createdAt, start, end)).length
  const revs = input.reviews.filter((r) => inRange(r.at, start, end))
  const topics = input.topics
    .filter((t) => inRange(t.lastAt, start, end))
    .map((t) => ({ id: t.topicId, title: GRAMMAR_BY_ID.get(t.topicId)?.title ?? t.topicId, bestScore: t.bestScore, mastered: t.mastered }))
  const contentThisWeek = input.content.filter((c) => inRange(c.lastAt, start, end))

  const errNow = new Map<string, number>()
  const errPrev = new Map<string, number>()
  for (const e of input.errors) {
    if (inRange(e.at, start, end)) errNow.set(e.tag, (errNow.get(e.tag) ?? 0) + 1)
    else if (inRange(e.at, prevStart, start)) errPrev.set(e.tag, (errPrev.get(e.tag) ?? 0) + 1)
  }
  const topErrors = [...errNow.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([tag, count]) => ({ tag, label: tagLabel(tag), count, prev: errPrev.get(tag) ?? 0 }))
  const improvedErrors = [...errPrev.entries()]
    .filter(([tag, prev]) => prev >= 3 && (errNow.get(tag) ?? 0) <= prev / 2)
    .map(([tag, prev]) => ({ tag, label: tagLabel(tag), prev, now: errNow.get(tag) ?? 0 }))
    .slice(0, 3)

  const report: WeeklyReport = {
    weekStart: start,
    weekEnd: end,
    days,
    totalSeconds,
    prevTotalSeconds: prevTotal,
    daysStudied,
    daysGoal: input.weeklyDaysGoal,
    minutesGoal: input.dailyMinutes * input.weeklyDaysGoal,
    answers: atts.length,
    accuracy: pct(correct, atts.length),
    bySkill,
    skillChanges,
    newWords,
    reviews: revs.length,
    reviewAccuracy: pct(revs.filter((r) => r.correct).length, revs.length),
    topics,
    listened: contentThisWeek.filter((c) => c.kind === 'listening').length,
    read: contentThisWeek.filter((c) => c.kind === 'reading').length,
    sounds: contentThisWeek.filter((c) => c.kind === 'pronunciation').length,
    dictations: contentThisWeek.filter((c) => c.kind === 'dictation').length,
    topErrors,
    improvedErrors,
    recommendations: [],
    empty: totalSeconds === 0 && atts.length === 0 && revs.length === 0,
  }
  report.recommendations = recommend(report)
  return report
}

/** Rule-based advice from the week's real numbers. No AI involved. */
export function recommend(r: WeeklyReport): string[] {
  const out: string[] = []
  if (r.empty) return ['Esta semana no hubo estudio registrado. Empieza con una sesión corta de 20 minutos: lo importante es retomar el hábito.']
  if (r.daysStudied < r.daysGoal) {
    out.push(
      `Estudiaste ${r.daysStudied} de ${r.daysGoal} días. Es mejor estudiar poco cada día que mucho un solo día: si tienes poco tiempo, haz una sesión de 20 minutos.`,
    )
  } else {
    out.push(`Cumpliste tu objetivo de ${r.daysGoal} días. ¡Mantén el ritmo!`)
  }
  const weak = r.bySkill.filter((s) => s.answers >= 5).sort((a, b) => a.accuracy - b.accuracy)[0]
  if (weak && weak.accuracy < 0.65) {
    const extra =
      weak.skill === 'listening'
        ? ' Escucha cada audio dos veces y prueba la velocidad lenta antes de mirar la transcripción.'
        : weak.skill === 'vocabulary'
          ? ' Haz tus repasos todos los días: así las palabras se fijan en la memoria.'
          : weak.skill === 'reading'
            ? ' Lee primero las preguntas y luego busca la respuesta en el texto.'
            : ''
    out.push(`Tu habilidad con menos aciertos fue ${SKILL_LABEL[weak.skill]} (${Math.round(weak.accuracy * 100)}%).${extra}`)
  }
  const top = r.topErrors[0]
  if (top && top.count >= 3) {
    const topic = ERROR_TAGS[top.tag]?.topic
    const t = topic ? GRAMMAR_BY_ID.get(topic) : undefined
    out.push(
      t
        ? `Tu error más repetido fue "${top.label}" (${top.count} veces). Repasa el tema "${t.title}" en la Biblioteca.`
        : `Tu error más repetido fue "${top.label}" (${top.count} veces). Fíjate en él durante tus próximas sesiones.`,
    )
  }
  if (r.reviews === 0 && r.totalSeconds > 0) out.push('No hiciste repasos esta semana. Dedica 5 minutos al día a la pestaña Repasar para no olvidar lo aprendido.')
  if (r.listened === 0 && r.totalSeconds > 0) out.push('No escuchaste ningún audio esta semana. El listening es tu prioridad: haz al menos 3 audios la próxima semana.')
  return out.slice(0, 4)
}

/** Plain-text version for copying. */
export function reportToText(r: WeeklyReport, fmt: (s: number) => string): string {
  const range = `${new Date(r.weekStart).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })} – ${new Date(addDays(r.weekEnd, -1)).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}`
  const lines = [
    `Informe semanal English Mastery System (${range})`,
    `Tiempo: ${fmt(r.totalSeconds)} · Días: ${r.daysStudied}/${r.daysGoal}`,
    r.accuracy !== null ? `Respuestas: ${r.answers} · Aciertos: ${Math.round(r.accuracy * 100)}%` : null,
    `Palabras nuevas: ${r.newWords} · Repasos: ${r.reviews}`,
    `Audios: ${r.listened} · Lecturas: ${r.read}`,
    ...r.skillChanges.map(
      (c) => `${SKILL_LABEL[c.skill]}: ${c.levelBefore && c.levelBefore !== c.levelAfter ? `${c.levelBefore} → ` : ''}${c.levelAfter} (${Math.round(c.after!)})`,
    ),
    r.topErrors.length ? `Errores frecuentes: ${r.topErrors.map((e) => `${e.label} ×${e.count}`).join('; ')}` : null,
    '',
    'Para la próxima semana:',
    ...r.recommendations.map((x) => `- ${x}`),
  ]
  return lines.filter((l): l is string => l !== null).join('\n')
}
