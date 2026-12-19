import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useRef, useState } from 'react'
import { ExerciseRunner } from '../../components/activities/ExerciseRunner'
import { ReviewQueue } from '../../components/activities/ReviewQueue'
import { SpeakButton } from '../../components/activities/SpeakButton'
import { SayIt, Shadow } from '../../components/activities/SpeechPractice'
import { TapText } from '../../components/activities/TapText'
import { Badge, Button, Card } from '../../components/ui'
import { GRAMMAR_BY_ID } from '../../content/grammar'
import { LISTENING_BY_ID } from '../../content/listening'
import { READING_BY_ID } from '../../content/reading'
import type { Accent, Exercise } from '../../content/types'
import { db } from '../../db/db'
import { addPhraseCard, recordAttempt, recordContent } from '../../db/repo'
import { LEVEL_DIFFICULTY } from '../../engine/rating'
import type { BlockProps } from './types'

export function ReviewBlock({ block, sessionId, onComplete }: BlockProps) {
  return (
    <div>
      <h2 className="mb-1 text-xl font-semibold">Repaso inteligente</h2>
      <p className="mb-4 text-sm text-zinc-500">Recuerda antes de ver la respuesta. Lo que olvides volverá antes.</p>
      <ReviewQueue
        max={Math.max(10, block.minutes * 3)}
        sessionId={sessionId}
        onFinish={(r) =>
          onComplete({
            score: r.reviewed ? r.correct / r.reviewed : undefined,
            summary: r.reviewed ? `${r.reviewed} repasos · ${r.correct} correctos` : 'Sin repasos pendientes',
          })
        }
      />
    </div>
  )
}

type SpeakItem = { kind: 'shadow'; text: string; es?: string; accent: Accent } | { kind: 'say'; es: string; answers: string[] }

export function SpeakingBlock({ block, sessionId, onComplete }: BlockProps) {
  const t = GRAMMAR_BY_ID.get(block.contentId!)!
  const lastListening = useLiveQuery(() => db.contentProgress.where('kind').equals('listening').toArray(), [])
  const items = useMemo<SpeakItem[] | null>(() => {
    if (!lastListening) return null
    const recent = [...lastListening].sort((a, b) => b.lastAt - a.lastAt)[0]
    const l = recent ? LISTENING_BY_ID.get(recent.id) : undefined
    const fromListening: SpeakItem[] = l
      ? (recent!.notUnderstood?.length ? recent!.notUnderstood : l.shadow).slice(0, 2).map((i) => ({
          kind: 'shadow' as const, text: l.lines[i].text, es: l.lines[i].es, accent: l.speakers[l.lines[i].speaker],
        }))
      : []
    const fromTopic: SpeakItem[] = t.examples.slice(0, 2).map((e) => ({ kind: 'shadow' as const, text: e.en, es: e.es, accent: 'en-US' as const }))
    return [...fromListening, ...fromTopic].slice(0, 3).concat(t.sayIt.map((s) => ({ kind: 'say' as const, ...s })))
    // items are fixed once computed for this block
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lastListening === undefined])
  const [i, setI] = useState(0)
  const ok = useRef({ n: 0, ok: 0 })
  if (!items) return null
  const it = items[i]
  const diff = LEVEL_DIFFICULTY[t.level]
  const advance = () => {
    if (i + 1 < items.length) setI(i + 1)
    else
      onComplete({
        score: ok.current.n ? ok.current.ok / ok.current.n : undefined,
        summary: `Speaking: ${items.length} actividades (${ok.current.ok}/${ok.current.n} frases correctas)`,
      })
  }
  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold">Speaking y pronunciación</h2>
        <p className="text-sm text-zinc-500">
          {it.kind === 'shadow' ? 'Shadowing: escucha e imita.' : `Construye la frase en inglés (${t.title}).`} · {i + 1}/{items.length}
        </p>
      </div>
      <Card>
        {it.kind === 'shadow' ? (
          <Shadow
            key={i}
            text={it.text}
            es={it.es}
            accent={it.accent}
            onDone={(s) => {
              if (s !== null)
                void recordAttempt({ skill: 'pronunciation', itemId: `sh:${it.text.slice(0, 40)}`, difficulty: diff, score: s, correct: s >= 0.8, sessionId, source: 'session' })
              advance()
            }}
          />
        ) : (
          <SayIt
            key={i}
            es={it.es}
            answers={it.answers}
            onDone={(r) => {
              ok.current.n++
              if (r.correct) ok.current.ok++
              void recordAttempt({
                skill: r.mode === 'voice' ? 'speaking' : 'writing', itemId: `say:${t.id}:${i}`, difficulty: diff, score: r.correct ? 1 : 0,
                correct: r.correct, sessionId, source: 'session', given: r.given, expected: it.answers[0],
              })
              advance()
            }}
          />
        )}
      </Card>
    </div>
  )
}

export function ReadingBlock({ block, sessionId, onComplete }: BlockProps) {
  const item = READING_BY_ID.get(block.contentId!)!
  const [step, setStep] = useState<'read' | 'questions' | 'summary'>('read')
  const [added, setAdded] = useState<Set<string>>(new Set())
  const [summary, setSummary] = useState('')
  const score = useRef(0)
  return (
    <div className="space-y-4">
      <div>
        <div className="flex gap-1.5">
          <Badge tone="accent">{item.level}</Badge>
          <Badge>{item.kind}</Badge>
        </div>
        <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
      </div>
      {step === 'read' && (
        <>
          <Card className="space-y-3">
            <p className="text-xs text-zinc-500">👆 Toca cualquier palabra para ver qué significa.</p>
            <TapText paragraphs={item.paragraphs} glossary={item.glossary} sourceId={item.id} />
            <SpeakButton text={item.paragraphs.join(' ')} label="Escuchar el texto" />
          </Card>
          <Card className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Vocabulario y expresiones</p>
            {item.glossary.map((g) => (
              <div key={g.en} className="flex items-center gap-2">
                <div className="flex-1 text-sm">
                  <span className="font-medium">{g.en}</span> <span className="text-zinc-500">· {g.es}</span>
                </div>
                <Button
                  variant="ghost"
                  className="min-h-8 px-2 py-1 text-sm"
                  disabled={added.has(g.en)}
                  onClick={async () => {
                    const example = item.paragraphs.join(' ').split(/(?<=[.!?])\s+/).find((s) => s.toLowerCase().includes(g.en.toLowerCase())) ?? g.en
                    await addPhraseCard(`${item.id}:${g.en}`, { en: g.en, es: g.es, example })
                    setAdded(new Set(added).add(g.en))
                  }}
                >
                  {added.has(g.en) ? 'Añadida' : '+ Repaso'}
                </Button>
              </div>
            ))}
          </Card>
          <Button full onClick={() => setStep('questions')}>
            Preguntas de comprensión
          </Button>
        </>
      )}
      {step === 'questions' && (
        <Card>
          <ExerciseRunner
            exercises={item.questions}
            sessionId={sessionId}
            skillFor={() => 'reading'}
            cardOnFail={false}
            onFinish={(s) => {
              score.current = s
              setStep('summary')
            }}
          />
        </Card>
      )}
      {step === 'summary' && (
        <Card className="space-y-3">
          <p className="text-[0.9375rem] font-medium">{item.summaryPrompt}</p>
          <textarea
            rows={4}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            className="w-full rounded-xl bg-white p-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
            placeholder="Write in English…"
          />
          <p className="text-xs text-zinc-500">Tu texto se guarda en tu historial de escritura.</p>
          <Button
            full
            onClick={async () => {
              if (summary.trim()) await db.writings.add({ at: Date.now(), prompt: item.summaryPrompt, text: summary, context: item.id })
              await recordContent(item.id, 'reading', score.current)
              onComplete({ score: score.current, summary: `${item.title}: ${Math.round(score.current * 100)}% de comprensión` })
            }}
          >
            {summary.trim() ? 'Guardar y terminar' : 'Terminar sin resumen'}
          </Button>
        </Card>
      )}
    </div>
  )
}

export function WritingBlock({ block, sessionId, onComplete }: BlockProps) {
  const t = GRAMMAR_BY_ID.get(block.contentId!)!
  const exercises = useMemo<Exercise[]>(() => {
    const built = [...t.practice, ...t.check].filter((e) => e.kind === 'order' || e.kind === 'translate' || e.kind === 'transform')
    const fromSay: Exercise[] = t.sayIt.map((s, i) => ({ kind: 'translate', id: `w:${t.id}:${i}`, level: t.level, es: s.es, answers: s.answers, explain: `Versión natural: ${s.answers[0]}` }))
    return [...built, ...fromSay].slice(0, 6)
  }, [t])
  return (
    <div>
      <h2 className="text-xl font-semibold">Writing: construcción de oraciones</h2>
      <p className="mb-4 text-sm text-zinc-500">{t.title}. Escribe oraciones completas, sin traductor.</p>
      <Card>
        <ExerciseRunner
          exercises={exercises}
          sessionId={sessionId}
          skillFor={() => 'writing'}
          onFinish={(s) => onComplete({ score: s, summary: `Writing: ${Math.round(s * 100)}% correcto` })}
        />
      </Card>
    </div>
  )
}
