import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ExerciseRunner } from '../components/activities/ExerciseRunner'
import { SayIt } from '../components/activities/SpeechPractice'
import { Badge, Button, Card, IdleBanner, Notice, ProgressBar, SectionTitle, cx } from '../components/ui'
import { EXAM_BY_PHASE, EXAM_MAX_PLAYS, EXAM_PASS, type ExamListening, type PhaseExam } from '../content/exams'
import { PHASES } from '../content/phases'
import { SKILL_LABEL, type Exercise } from '../content/types'
import { db } from '../db/db'
import { getProfile, getSkills, recordAttempt, updateProfile } from '../db/repo'
import { EXAM_SECTIONS, SECTION_LABEL, examEligibility, scoreExam, type ExamAttemptRow, type ExamSection } from '../engine/exam'
import { difficultyOf } from '../engine/rating'
import { useProfile } from '../hooks/useData'
import { useStudyTimer } from '../hooks/useStudyTimer'
import { speakDialogue, stopSpeaking, ttsSupported } from '../speech/tts'

type Step =
  | { k: 'intro' }
  | { k: 'listen'; i: number; stage: 'audio' | 'questions' }
  | { k: 'reading' }
  | { k: 'language' }
  | { k: 'writing' }
  | { k: 'speaking'; i: number }
  | { k: 'result'; row: ExamAttemptRow }

interface ReviewItem {
  section: ExamSection
  prompt: string
  given: string
  expected: string
  correct: boolean
  explain?: string
}

function promptOf(ex: Exercise): string {
  switch (ex.kind) {
    case 'mc':
      return ex.prompt
    case 'gap':
      return ex.sentence
    case 'transform':
      return `${ex.instruction}: ${ex.source}`
    case 'translate':
    case 'order':
      return ex.es
  }
}

/** End-of-exam correction: every answer, with mistakes first in each section. */
function ExamReview({ items }: { items: ReviewItem[] }) {
  const [open, setOpen] = useState<ExamSection | null>(null)
  if (!items.length) return null
  return (
    <>
      <SectionTitle>Revisión de tus respuestas</SectionTitle>
      <div className="space-y-2">
        {EXAM_SECTIONS.map((s) => {
          const list = items.filter((x) => x.section === s)
          if (!list.length) return null
          const wrong = list.filter((x) => !x.correct).length
          const sorted = [...list.filter((x) => !x.correct), ...list.filter((x) => x.correct)]
          return (
            <Card key={s} className="p-0">
              <button className="flex w-full items-center justify-between px-4 py-3 text-left" onClick={() => setOpen(open === s ? null : s)}>
                <span className="font-medium">{SECTION_LABEL[s]}</span>
                <span className="text-sm text-zinc-500">
                  {list.length - wrong}/{list.length} bien {open === s ? '▲' : '▼'}
                </span>
              </button>
              {open === s && (
                <div className="space-y-2 px-4 pb-4">
                  {sorted.map((x, i) => (
                    <div
                      key={i}
                      className={cx(
                        'rounded-xl p-3 text-sm',
                        x.correct ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200',
                      )}
                    >
                      <p className="font-medium">
                        {x.correct ? '✓' : '✗'} {x.prompt}
                      </p>
                      {!x.correct && (
                        <p className="mt-1">
                          Tu respuesta: <span className="line-through opacity-70">{x.given || '(sin respuesta)'}</span>
                        </p>
                      )}
                      <p className="mt-1">
                        {x.correct ? 'Respondiste' : 'Correcto'}: <strong>{x.correct ? x.given : x.expected}</strong>
                      </p>
                      {x.explain && <p className="mt-1 opacity-90">{x.explain}</p>}
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )
        })}
      </div>
    </>
  )
}

const countWords = (t: string) => t.trim().split(/\s+/).filter(Boolean).length

function ExamPlayer({ item, onReady }: { item: ExamListening; onReady: () => void }) {
  const profile = useProfile()
  const [plays, setPlays] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [line, setLine] = useState(-1)
  const handle = useRef<{ cancel: () => void } | null>(null)
  useEffect(() => () => handle.current?.cancel(), [])
  const left = EXAM_MAX_PLAYS - plays
  return (
    <div className="space-y-3">
      <div className="rounded-xl bg-accent-50 p-4 dark:bg-accent-500/10">
        <div className="flex items-center gap-3">
          <Button
            disabled={playing || left <= 0 || !ttsSupported()}
            onClick={async () => {
              setPlaying(true)
              setPlays((p) => p + 1)
              const h = speakDialogue(item.lines, item.speakers, profile?.voiceRate ?? 1, setLine)
              handle.current = h
              await h.done
              setPlaying(false)
              setLine(-1)
            }}
          >
            {playing ? 'Reproduciendo…' : 'Reproducir audio'}
          </Button>
          <span className="text-sm text-accent-700 dark:text-accent-400">
            {playing && line >= 0 ? `frase ${line + 1}/${item.lines.length}` : `Te quedan ${left} ${left === 1 ? 'reproducción' : 'reproducciones'}`}
          </span>
        </div>
      </div>
      {!ttsSupported() && <Notice tone="rose">Este dispositivo no tiene voces de texto a voz, así que no se puede hacer la parte de listening.</Notice>}
      <p className="text-sm text-zinc-500">Sin transcripción: como en un examen real, solo puedes escuchar {EXAM_MAX_PLAYS} veces.</p>
      <Button full variant={plays > 0 ? 'primary' : 'secondary'} disabled={playing || (plays === 0 && ttsSupported())} onClick={onReady}>
        Ir a las preguntas
      </Button>
    </div>
  )
}

function Writing({ exam, onDone }: { exam: PhaseExam; onDone: (words: number) => void }) {
  const [text, setText] = useState('')
  const [checks, setChecks] = useState<boolean[]>(exam.writing.checklist.map(() => false))
  const words = countWords(text)
  const enough = words >= exam.writing.minWords
  return (
    <div className="space-y-3">
      <p className="font-medium">{exam.writing.promptEs}</p>
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={9}
        autoCapitalize="sentences"
        className="w-full rounded-xl bg-white p-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
        placeholder="Escribe en inglés…"
      />
      <p className={enough ? 'text-sm text-emerald-600' : 'text-sm text-zinc-500'}>
        {words}/{exam.writing.minWords} palabras
      </p>
      {enough && (
        <Card className="space-y-2">
          <p className="text-sm font-medium">Revisa tu texto antes de entregarlo:</p>
          {exam.writing.checklist.map((c, i) => (
            <label key={c} className="flex items-start gap-2 text-sm">
              <input
                type="checkbox"
                className="mt-0.5 h-4 w-4"
                checked={checks[i]}
                onChange={(e) => setChecks(checks.map((v, j) => (j === i ? e.target.checked : v)))}
              />
              <span>{c}</span>
            </label>
          ))}
          <p className="text-xs text-zinc-500">La app no puede corregir textos libres sin IA: esta parte se aprueba al cumplir el mínimo de palabras, y la revisión es tuya.</p>
        </Card>
      )}
      <Button
        full
        disabled={!enough}
        onClick={async () => {
          await db.writings.add({ at: Date.now(), prompt: exam.writing.promptEs, text, context: `exam-${exam.toPhase}`, checklist: checks })
          onDone(words)
        }}
      >
        Entregar y seguir
      </Button>
    </div>
  )
}

export default function Exam() {
  const nav = useNavigate()
  const data = useLiveQuery(async () => {
    const [profile, skills] = await Promise.all([getProfile(), getSkills()])
    return { profile, skills }
  }, [])
  const [step, setStep] = useState<Step>({ k: 'intro' })
  const scores = useRef<Record<ExamSection, number[]>>({ listening: [], reading: [], language: [], speaking: [] })
  const words = useRef(0)
  const review = useRef<ReviewItem[]>([])
  const examRef = useRef<PhaseExam | null>(null)
  const timer = useStudyTimer('exam', step.k !== 'intro' && step.k !== 'result')

  useEffect(() => () => stopSpeaking(), [])

  if (!data) return null
  const { profile, skills } = data
  const attempts = profile.examAttempts ?? []
  const elig = examEligibility(profile.phase, skills, attempts)
  const exam = examRef.current ?? (elig.status === 'ready' ? EXAM_BY_PHASE.get(elig.toPhase) ?? null : null)

  const add = (s: ExamSection, results: boolean[]) => scores.current[s].push(...results.map((r) => (r ? 1 : 0)))
  const addRunner = (s: ExamSection, res: { ex: Exercise; r: { correct: boolean; given: string; expected: string } }[]) => {
    add(
      s,
      res.map((x) => x.r.correct),
    )
    review.current.push(...res.map(({ ex, r }) => ({ section: s, prompt: promptOf(ex), given: r.given, expected: r.expected, correct: r.correct, explain: ex.explain })))
  }
  const sectionScore = (s: ExamSection) => {
    const a = scores.current[s]
    return a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0
  }

  async function finish(e: PhaseExam) {
    const sections = Object.fromEntries(EXAM_SECTIONS.map((s) => [s, sectionScore(s)])) as Record<ExamSection, number>
    const weights = Object.fromEntries(EXAM_SECTIONS.map((s) => [s, scores.current[s].length])) as Record<ExamSection, number>
    const { overall, passed } = scoreExam(sections, weights, words.current >= e.writing.minWords)
    const row: ExamAttemptRow = { toPhase: e.toPhase, at: Date.now(), overall, sections, writingWords: words.current, passed }
    const p = await getProfile()
    await updateProfile({ examAttempts: [...(p.examAttempts ?? []), row], ...(passed ? { phase: Math.max(p.phase, e.toPhase) } : {}) })
    setStep({ k: 'result', row })
  }

  // ---------- Result ----------
  if (step.k === 'result') {
    const r = step.row
    const next = PHASES[r.toPhase - 1]
    return (
      <div className="py-6">
        <p className="text-sm text-zinc-500">Resultado del examen</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">{r.passed ? '¡Aprobado! 🎉' : 'Aún no'}</h1>
        <p className="mt-1 text-sm text-zinc-500">
          Nota total {Math.round(r.overall * 100)}% · se necesita {Math.round(EXAM_PASS.overall * 100)}% y {Math.round(EXAM_PASS.section * 100)}% en cada sección
        </p>
        <Card className="mt-4 space-y-3">
          {EXAM_SECTIONS.map((s) => (
            <div key={s}>
              <div className="flex justify-between text-sm">
                <span>{SECTION_LABEL[s]}</span>
                <span className="tabular-nums">{Math.round(r.sections[s] * 100)}%</span>
              </div>
              <ProgressBar value={r.sections[s]} tone={r.sections[s] >= EXAM_PASS.section ? 'green' : 'amber'} className="mt-1" />
            </div>
          ))}
          <div className="flex justify-between text-sm">
            <span>Writing</span>
            <span>{r.writingWords} palabras · entregado</span>
          </div>
        </Card>
        {r.passed ? (
          <Notice tone="accent">
            <p className="mt-3 font-medium">Pasas a la fase {next.n}: {next.title}.</p>
            <p className="mt-1">Tus sesiones diarias ya se ajustan a la nueva fase.</p>
          </Notice>
        ) : (
          <div className="mt-3">
            <Notice tone="amber">
              Refuerza {EXAM_SECTIONS.filter((s) => r.sections[s] < EXAM_PASS.section).map((s) => SECTION_LABEL[s]).join(', ') || 'las secciones con nota más baja'} con tus
              sesiones diarias y la Biblioteca. Podrás repetir el examen dentro de 24 horas, siempre que sigas cumpliendo los requisitos de la fase. Tus errores quedaron registrados y orientarán tus próximas lecciones.
            </Notice>
          </div>
        )}
        <ExamReview items={review.current} />
        <Button full className="mt-6" onClick={() => nav('/progress')}>
          Volver a Progreso
        </Button>
      </div>
    )
  }

  // ---------- Intro / not available ----------
  if (step.k === 'intro' || !exam) {
    return (
      <div className="py-3">
        <Link to="/progress" className="text-sm text-zinc-500">
          ← Progreso
        </Link>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">Examen de fase</h1>
        {elig.status === 'final' && <Notice tone="accent">Estás en la última fase. No hay más exámenes de paso.</Notice>}
        {elig.status === 'locked' && (
          <div className="mt-3 space-y-3">
            <Notice>
              El examen para pasar a la fase {profile.phase + 1} se desbloquea cuando cumplas los requisitos de tu fase actual en todas las habilidades.
            </Notice>
            <Card className="text-sm">
              <p className="font-medium">Te falta en:</p>
              <p className="mt-1 text-zinc-600 dark:text-zinc-400">{elig.missing.map((s) => SKILL_LABEL[s]).join(', ')}</p>
              <p className="mt-2 text-xs text-zinc-500">Los detalles están en Progreso → Fase actual.</p>
            </Card>
          </div>
        )}
        {elig.status === 'cooldown' && (
          <Notice tone="amber">
            Podrás repetir el examen el {new Date(elig.until).toLocaleString('es-CO', { weekday: 'long', hour: 'numeric', minute: '2-digit' })}. Mientras tanto,
            refuerza tus puntos débiles.
          </Notice>
        )}
        {elig.status === 'ready' && exam && (
          <div className="mt-3 space-y-3">
            <Card>
              <p className="font-medium">{exam.title}</p>
              <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
                <li>Listening: {exam.listening.length} audios, máximo {EXAM_MAX_PLAYS} reproducciones cada uno, sin transcripción</li>
                <li>Reading: 1 texto con {exam.reading.questions.length} preguntas</li>
                <li>Gramática y vocabulario: {exam.language.length} preguntas</li>
                <li>Writing: un texto de {exam.writing.minWords}+ palabras</li>
                <li>No verás si aciertas mientras respondes: la corrección completa aparece al final</li>
                <li>Speaking: {exam.speaking.length} frases en voz alta (o escritas si el micrófono falla)</li>
              </ul>
              <p className="mt-3 text-sm">
                Para aprobar necesitas <strong>{Math.round(EXAM_PASS.overall * 100)}% en total</strong> y al menos{' '}
                <strong>{Math.round(EXAM_PASS.section * 100)}% en cada sección</strong>. Si apruebas, pasas a la fase {exam.toPhase}.
              </p>
              <p className="mt-2 text-xs text-zinc-500">Dura unos 25–35 minutos. Hazlo de una vez: si sales, tendrás que empezar de nuevo.</p>
            </Card>
            <Button
              full
              onClick={() => {
                examRef.current = exam
                setStep({ k: 'listen', i: 0, stage: 'audio' })
              }}
            >
              Empezar el examen
            </Button>
          </div>
        )}
        {attempts.length > 0 && (
          <>
            <SectionTitle>Intentos anteriores</SectionTitle>
            <Card className="space-y-2">
              {[...attempts].reverse().map((a) => (
                <div key={a.at} className="flex justify-between text-sm">
                  <span>
                    Fase {a.toPhase - 1} → {a.toPhase} · {new Date(a.at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}
                  </span>
                  <Badge tone={a.passed ? 'green' : 'amber'}>
                    {Math.round(a.overall * 100)}% {a.passed ? 'aprobado' : ''}
                  </Badge>
                </div>
              ))}
            </Card>
          </>
        )}
      </div>
    )
  }

  // ---------- Running ----------
  const order: ExamSection[] = ['listening', 'reading', 'language', 'speaking']
  const label = step.k === 'listen' ? 'listening' : step.k === 'writing' ? 'writing' : step.k
  const idx = step.k === 'writing' ? 3 : step.k === 'speaking' ? 4 : order.indexOf(label as ExamSection)
  const header = (
    <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{SECTION_LABEL[label as ExamSection | 'writing']}</span>
        <span className="text-xs text-zinc-500">Sección {idx + 1} de 5</span>
      </div>
      <ProgressBar value={idx / 5} className="mt-2" />
      {timer.idle && (
        <div className="mt-2">
          <IdleBanner minutes={timer.threshold / 60} />
        </div>
      )}
    </div>
  )
  const skillForLanguage = (ex: Exercise) => (ex.id.includes('-v') ? 'vocabulary' : ex.kind === 'translate' || ex.kind === 'transform' ? 'writing' : 'grammar')

  return (
    <div className="py-3">
      {header}
      {step.k === 'listen' && step.stage === 'audio' && (
        <div>
          <h2 className="text-xl font-semibold">
            Audio {step.i + 1} de {exam.listening.length}: {exam.listening[step.i].title}
          </h2>
          <div className="mt-3">
            <ExamPlayer key={step.i} item={exam.listening[step.i]} onReady={() => setStep({ k: 'listen', i: step.i, stage: 'questions' })} />
          </div>
        </div>
      )}
      {step.k === 'listen' && step.stage === 'questions' && (
        <Card>
          <ExerciseRunner
            key={`lq-${step.i}`}
            exercises={exam.listening[step.i].questions}
            skillFor={() => 'listening'}
            cardOnFail={false}
            hideFeedback
            source="exam"
            title={exam.listening[step.i].title}
            onFinish={(_, res) => {
              addRunner('listening', res)
              if (step.i + 1 < exam.listening.length) setStep({ k: 'listen', i: step.i + 1, stage: 'audio' })
              else setStep({ k: 'reading' })
            }}
          />
        </Card>
      )}
      {step.k === 'reading' && (
        <div className="space-y-4">
          <Card>
            <h2 className="text-lg font-semibold">{exam.reading.title}</h2>
            {exam.reading.paragraphs.map((p, i) => (
              <p key={i} className="mt-2 text-[0.9375rem] leading-relaxed">
                {p}
              </p>
            ))}
          </Card>
          <Card>
            <ExerciseRunner
              exercises={exam.reading.questions}
              skillFor={() => 'reading'}
              cardOnFail={false}
              hideFeedback
              source="exam"
              onFinish={(_, res) => {
                addRunner('reading', res)
                setStep({ k: 'language' })
              }}
            />
          </Card>
        </div>
      )}
      {step.k === 'language' && (
        <Card>
          <ExerciseRunner
            exercises={exam.language}
            skillFor={skillForLanguage}
            cardOnFail={false}
            hideFeedback
            source="exam"
            onFinish={(_, res) => {
              addRunner('language', res)
              setStep({ k: 'writing' })
            }}
          />
        </Card>
      )}
      {step.k === 'writing' && (
        <Writing
          exam={exam}
          onDone={(w) => {
            words.current = w
            setStep({ k: 'speaking', i: 0 })
          }}
        />
      )}
      {step.k === 'speaking' && (
        <Card>
          <p className="mb-3 text-xs text-zinc-500">
            Frase {step.i + 1} de {exam.speaking.length}
          </p>
          <SayIt
            key={step.i}
            es={exam.speaking[step.i].es}
            answers={exam.speaking[step.i].answers}
            hideFeedback
            onDone={async (r) => {
              add('speaking', [r.correct])
              review.current.push({ section: 'speaking', prompt: exam.speaking[step.i].es, given: r.given, expected: exam.speaking[step.i].answers[0], correct: r.correct })
              await recordAttempt({
                skill: r.mode === 'voice' ? 'speaking' : 'writing',
                itemId: `exam-${exam.toPhase}-s${step.i}`,
                difficulty: difficultyOf(exam.level),
                score: r.correct ? 1 : 0,
                correct: r.correct,
                source: 'exam',
                given: r.given,
                expected: exam.speaking[step.i].answers[0],
              })
              if (step.i + 1 < exam.speaking.length) setStep({ k: 'speaking', i: step.i + 1 })
              else await finish(exam)
            }}
          />
        </Card>
      )}
    </div>
  )
}
