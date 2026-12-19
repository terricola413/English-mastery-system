import { useLiveQuery } from 'dexie-react-hooks'
import { useCallback, useEffect, useRef } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Badge, Button, Card, SectionTitle, cx } from '../components/ui'
import { tagLabel } from '../content/errorTags'
import { db, type BlockType } from '../db/db'
import { addActiveSeconds, completeBlock, endSession } from '../db/sessions'
import { formatMinutes } from '../engine/stats'
import { idleThresholdSeconds, useActiveSeconds, useProfile } from '../hooks/useData'
import { stopSpeaking } from '../speech/tts'
import { LessonBlock } from './blocks/LessonBlock'
import { ListeningBlock } from './blocks/ListeningBlock'
import { ReadingBlock, ReviewBlock, SpeakingBlock, WritingBlock } from './blocks/OtherBlocks'
import type { BlockProps } from './blocks/types'

export const BLOCK_LABEL: Record<BlockType, string> = {
  review: 'Repaso inteligente',
  listening: 'Listening',
  lesson: 'Vocabulario y gramática',
  speaking: 'Speaking y pronunciación',
  reading: 'Reading',
  writing: 'Writing',
}

const COMPONENTS: Record<BlockType, (p: BlockProps) => React.ReactNode> = {
  review: ReviewBlock,
  listening: ListeningBlock,
  lesson: LessonBlock,
  speaking: SpeakingBlock,
  reading: ReadingBlock,
  writing: WritingBlock,
}

function Summary({ id }: { id: string }) {
  const nav = useNavigate()
  const data = useLiveQuery(async () => {
    const s = await db.sessions.get(id)
    const errors = await db.errors.where('at').aboveOrEqual(s?.startedAt ?? 0).filter((e) => e.sessionId === id).toArray()
    const attempts = await db.attempts.where('sessionId').equals(id).toArray()
    return { s, errors, attempts }
  }, [id])
  if (!data?.s) return null
  const { s, errors, attempts } = data
  const byTag = new Map<string, number>()
  for (const e of errors) byTag.set(e.tag, (byTag.get(e.tag) ?? 0) + 1)
  const correct = attempts.filter((a) => a.correct).length
  return (
    <div className="py-6">
      <p className="text-sm text-zinc-500">Resumen de la sesión</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight">{formatMinutes(s.activeSeconds)} de estudio</h1>
      <p className="mt-1 text-sm text-zinc-500">
        {attempts.length} respuestas calificadas · {correct} correctas
      </p>
      <SectionTitle>Bloques</SectionTitle>
      <Card className="space-y-3">
        {s.blocks.map((b, i) => (
          <div key={i} className="flex items-start justify-between gap-3 text-sm">
            <div>
              <p className="font-medium">{BLOCK_LABEL[b.type]}</p>
              <p className="text-zinc-500">{b.summary ?? (b.status === 'skipped' ? 'Saltado' : 'Sin completar')}</p>
            </div>
            {b.score !== undefined && <Badge tone={b.score >= 0.8 ? 'green' : b.score >= 0.6 ? 'amber' : 'rose'}>{Math.round(b.score * 100)}%</Badge>}
          </div>
        ))}
      </Card>
      {byTag.size > 0 && (
        <>
          <SectionTitle>Errores registrados hoy</SectionTitle>
          <Card className="space-y-1.5">
            {[...byTag.entries()]
              .sort((a, b) => b[1] - a[1])
              .map(([tag, n]) => (
                <div key={tag} className="flex justify-between text-sm">
                  <span>{tagLabel(tag)}</span>
                  <span className="tabular-nums text-zinc-500">×{n}</span>
                </div>
              ))}
            <p className="pt-2 text-xs text-zinc-500">Estos errores entran en tu repaso y orientan tus próximas lecciones.</p>
          </Card>
        </>
      )}
      <Button full className="mt-6" onClick={() => nav(s.free ? '/library' : '/')}>
        {s.free ? 'Volver a la Biblioteca' : 'Volver al inicio'}
      </Button>
    </div>
  )
}

export default function SessionRunner() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const session = useLiveQuery(() => db.sessions.get(id), [id])
  const pending = useRef(0)
  const running = !!session && !session.endedAt

  const flush = useCallback(async () => {
    const s = pending.current
    pending.current = 0
    if (s !== 0) await addActiveSeconds(id, s)
  }, [id])

  const onTick = useCallback(
    (s: number) => {
      pending.current += s
      if (Math.abs(pending.current) >= 10) void flush()
    },
    [flush],
  )
  const profile = useProfile()
  const { idle } = useActiveSeconds(running, onTick, idleThresholdSeconds(profile?.phase ?? 1))
  useEffect(
    () => () => {
      stopSpeaking()
      void flush()
    },
    [flush],
  )

  if (session === undefined) return null
  if (session === null || !session) return <p className="py-10 text-center text-sm text-zinc-500">Sesión no encontrada.</p>
  if (session.endedAt || session.current >= session.blocks.length) return <Summary id={id} />

  const block = session.blocks[session.current]
  const Comp = COMPONENTS[block.type]
  const elapsed = session.activeSeconds + pending.current

  return (
    <div className="py-3">
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
        <div className="flex items-center justify-between">
          <button
            className="text-sm text-zinc-500"
            onClick={async () => {
              await flush()
              nav(session.free ? '/library' : '/')
            }}
          >
            ← Salir (se guarda)
          </button>
          <span className={cx('text-xs tabular-nums', idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
            {idle ? '⏸ ' : ''}
            {formatMinutes(Math.max(0, elapsed))}
          </span>
        </div>
        <div className="mt-2 flex gap-1">
          {session.blocks.map((b, i) => (
            <div
              key={i}
              className={cx(
                'h-1.5 flex-1 rounded-full',
                i < session.current ? (b.status === 'skipped' ? 'bg-zinc-300 dark:bg-zinc-700' : 'bg-accent-500') : i === session.current ? 'bg-accent-300 dark:bg-accent-500/50' : 'bg-zinc-200 dark:bg-zinc-800',
              )}
            />
          ))}
        </div>
        <div className="mt-2 flex items-center justify-between">
          <p className="text-sm font-medium">
            {BLOCK_LABEL[block.type]} <span className="font-normal text-zinc-500">· ~{block.minutes} min</span>
          </p>
          <button
            className="text-xs text-zinc-500 underline"
            onClick={() => {
              stopSpeaking()
              void completeBlock(id, session.current, { status: 'skipped' })
            }}
          >
            Saltar bloque
          </button>
        </div>
        <p className="mt-0.5 text-xs text-zinc-400">{block.reason}</p>
        {idle && (
          <div className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
            ⏸ Tiempo en pausa: no detectamos actividad en {idleThresholdSeconds(profile?.phase ?? 1) / 60} min. Toca la pantalla para seguir; ese rato no
            cuenta como estudio.
          </div>
        )}
      </div>
      <Comp
        key={`${session.current}`}
        block={block}
        sessionId={id}
        onComplete={(r) => {
          stopSpeaking()
          void completeBlock(id, session.current, {
            status: r.skipped ? 'skipped' : 'done',
            score: r.score,
            summary: r.summary,
          })
        }}
      />
      <div className="mt-8 text-center">
        <button className="text-xs text-zinc-400 underline" onClick={() => void endSession(id)}>
          Terminar la sesión aquí
        </button>
      </div>
    </div>
  )
}
