import { useLiveQuery } from 'dexie-react-hooks'
import { useNavigate } from 'react-router-dom'
import { Badge, Button, Card, Notice, ProgressBar, SectionTitle } from '../components/ui'
import { GRAMMAR_BY_ID } from '../content/grammar'
import { PHASES } from '../content/phases'
import { SKILL_LABEL, SKILLS, type Skill } from '../content/types'
import { db } from '../db/db'
import { getSkills } from '../db/repo'
import { buildPlan, createSession } from '../db/sessions'
import { confidence, ratingToLevel } from '../engine/rating'
import { overallLevel } from '../engine/summary'

const ADVICE: Partial<Record<Skill, string>> = {
  listening: 'Más audios por sesión, empezando a velocidad reducida y subiendo poco a poco.',
  vocabulary: 'Repaso diario de vocabulario en contexto con recuerdo activo.',
  grammar: 'Temas de gramática en orden, con evaluación al final de cada uno.',
  reading: 'Lecturas graduadas con glosario y preguntas.',
  writing: 'Construcción de oraciones y traducción controlada.',
  speaking: 'Shadowing y frases para decir sin traducir.',
  pronunciation: 'Shadowing con comparación por reconocimiento de voz.',
}

export default function DiagnosticResult() {
  const nav = useNavigate()
  const data = useLiveQuery(async () => {
    const skills = await getSkills()
    const plan = await buildPlan()
    const diag = await db.diagnostics.orderBy('at').last()
    return { skills, plan, diag }
  }, [])
  if (!data) return null
  const { skills, plan, diag } = data
  const measured = SKILLS.filter((s) => skills[s].n > 0)
  const sorted = [...measured].sort((a, b) => skills[b].rating - skills[a].rating)
  const strengths = sorted.slice(0, 2)
  const weaknesses = sorted.slice(-2).reverse()
  const overall = overallLevel(skills)
  const lesson = plan.find((b) => b.type === 'lesson')

  return (
    <div className="py-6">
      <p className="text-sm text-zinc-500">Resultado del diagnóstico</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">
        Nivel estimado: {overall ? overall.level : '—'}
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        Basado en {diag?.answered ?? 0} respuestas ({diag?.correct ?? 0} correctas). Es un punto de partida: la estimación se afina con cada
        actividad.
      </p>

      <SectionTitle>Por habilidad</SectionTitle>
      <Card className="space-y-3">
        {SKILLS.map((s) => {
          const r = skills[s]
          const has = r.n > 0 || r.selfAssessed
          return (
            <div key={s}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium">{SKILL_LABEL[s]}</span>
                <span className="flex items-center gap-2">
                  {r.selfAssessed && <Badge>autoevaluación</Badge>}
                  <span className="tabular-nums text-zinc-600 dark:text-zinc-300">{has ? ratingToLevel(r.rating) : 'Sin datos'}</span>
                </span>
              </div>
              <ProgressBar value={has ? r.rating / 100 : 0} className="mt-1.5" tone={has ? 'accent' : 'zinc'} />
              {has && !r.selfAssessed && <p className="mt-1 text-[0.6875rem] text-zinc-400">Confianza {confidence(r.n)}</p>}
            </div>
          )
        })}
      </Card>

      {measured.length >= 2 && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600">Fortalezas</p>
            <ul className="mt-2 space-y-1 text-sm">
              {strengths.map((s) => (
                <li key={s}>
                  {SKILL_LABEL[s]} · {ratingToLevel(skills[s].rating)}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-600">A reforzar</p>
            <ul className="mt-2 space-y-2 text-sm">
              {weaknesses.map((s) => (
                <li key={s}>
                  <span className="font-medium">{SKILL_LABEL[s]}</span>
                  <span className="block text-zinc-500">{ADVICE[s]}</span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      <SectionTitle>Tu ruta</SectionTitle>
      <Card>
        <p className="font-medium">Fase 1 · {PHASES[0].title}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
          {PHASES[0].objectives.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ul>
        {lesson?.contentId && (
          <p className="mt-3 text-sm">
            Primer tema de gramática: <strong>{GRAMMAR_BY_ID.get(lesson.contentId)?.title}</strong>
            <span className="block text-zinc-500">{lesson.reason}</span>
          </p>
        )}
        <p className="mt-3 text-xs text-zinc-500">{PHASES[0].estimate} Es una referencia, no una promesa.</p>
      </Card>

      <div className="mt-4">
        <Notice tone="accent">
          Tus errores del diagnóstico ya están en tu lista de repaso. Volverán a aparecer hasta que los domines.
        </Notice>
      </div>

      <Button
        full
        className="mt-6"
        onClick={async () => {
          const s = await createSession()
          nav(`/session/${s.id}`)
        }}
      >
        Empezar mi primera sesión
      </Button>
      <Button full variant="ghost" className="mt-2" onClick={() => nav('/')}>
        Ir al inicio
      </Button>
    </div>
  )
}
