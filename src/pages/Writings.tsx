import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge, Button, Card, Notice, PageHeader, SectionTitle } from '../components/ui'
import { EXAM_BY_PHASE } from '../content/exams'
import { GRAMMAR_BY_ID } from '../content/grammar'
import { READING_BY_ID } from '../content/reading'
import { db, type Writing } from '../db/db'
import { textStats, writingTrend } from '../engine/writingStats'

interface Source {
  kind: string
  title: string
  model?: string
  checklist?: string[]
}

function sourceOf(w: Writing): Source {
  const ex = /^exam-(\d+)$/.exec(w.context)
  if (ex) {
    const e = EXAM_BY_PHASE.get(Number(ex[1]))
    return { kind: 'Examen', title: `Fase ${Number(ex[1]) - 1} → ${ex[1]}`, checklist: e?.writing.checklist }
  }
  const g = GRAMMAR_BY_ID.get(w.context)
  if (g) return { kind: 'Lección', title: g.titleEs, model: g.production.model, checklist: g.production.checklist }
  const r = READING_BY_ID.get(w.context)
  if (r) return { kind: 'Resumen', title: r.title }
  return { kind: 'Texto', title: w.context }
}

function Stats({ text }: { text: string }) {
  const s = textStats(text)
  return (
    <div className="grid grid-cols-4 gap-1.5 text-center">
      {[
        [s.words, 'palabras'],
        [s.unique, 'distintas'],
        [s.avgSentence, 'por frase'],
        [s.connectors.length, 'conectores'],
      ].map(([v, l]) => (
        <div key={l} className="rounded-lg bg-zinc-50 py-1.5 dark:bg-zinc-800/50">
          <p className="text-sm font-semibold tabular-nums">{v}</p>
          <p className="text-[0.625rem] text-zinc-500">{l}</p>
        </div>
      ))}
    </div>
  )
}

function Entry({ w, versions }: { w: Writing; versions: number }) {
  const [open, setOpen] = useState(false)
  const [rewrite, setRewrite] = useState<string | null>(null)
  const src = sourceOf(w)
  const s = textStats(w.text)
  return (
    <Card className="p-0">
      <button className="w-full px-4 py-3 text-left" onClick={() => setOpen(!open)}>
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5">
            <Badge>{src.kind}</Badge>
            <span className="truncate text-sm font-medium">{src.title}</span>
          </span>
          <span className="shrink-0 text-xs text-zinc-500">{new Date(w.at).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}</span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm text-zinc-600 dark:text-zinc-400">{w.text}</p>
        <p className="mt-1 text-[0.6875rem] text-zinc-400">
          {s.words} palabras{versions > 1 ? ` · ${versions} versiones de este tema` : ''} {open ? '▲' : '▼'}
        </p>
      </button>
      {open && (
        <div className="space-y-3 px-4 pb-4">
          <p className="text-xs text-zinc-500">Tarea: {w.prompt}</p>
          <p className="whitespace-pre-wrap rounded-xl bg-white p-3 text-[0.9375rem] leading-relaxed ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-800">{w.text}</p>
          <Stats text={w.text} />
          {s.connectors.length > 0 && <p className="text-xs text-zinc-500">Conectores usados: {s.connectors.join(', ')}</p>}
          {src.model && (
            <div className="rounded-xl bg-accent-50 p-3 text-sm dark:bg-accent-500/10">
              <p className="text-xs font-semibold uppercase tracking-wide text-accent-700 dark:text-accent-400">Texto modelo</p>
              <p className="mt-1">{src.model}</p>
              <p className="mt-1 text-xs text-zinc-500">Compara: ¿qué estructuras o palabras del modelo podrías usar tú?</p>
            </div>
          )}
          {src.checklist && (
            <div className="text-sm">
              <p className="text-xs font-semibold uppercase tracking-wide text-zinc-500">Lista de revisión</p>
              <ul className="mt-1 space-y-1">
                {src.checklist.map((c, i) => (
                  <li key={c} className="flex gap-2">
                    <span>{w.checklist ? (w.checklist[i] ? '☑' : '☐') : '•'}</span>
                    <span>{c}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
          {rewrite === null ? (
            <Button full variant="secondary" onClick={() => setRewrite(w.text)}>
              Escribir una versión mejorada
            </Button>
          ) : (
            <div className="space-y-2">
              <textarea
                value={rewrite}
                onChange={(e) => setRewrite(e.target.value)}
                rows={7}
                autoCapitalize="sentences"
                lang="en"
                className="w-full rounded-xl bg-white p-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
              />
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => setRewrite(null)}>
                  Cancelar
                </Button>
                <Button
                  className="flex-1"
                  disabled={rewrite.trim().split(/\s+/).length < 4 || rewrite.trim() === w.text.trim()}
                  onClick={async () => {
                    await db.writings.add({ at: Date.now(), prompt: w.prompt, text: rewrite.trim(), context: w.context })
                    setRewrite(null)
                    setOpen(false)
                  }}
                >
                  Guardar nueva versión
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
    </Card>
  )
}

export default function Writings() {
  const rows = useLiveQuery(() => db.writings.orderBy('at').toArray(), [])
  if (!rows) return null
  const trend = writingTrend(rows.map((r) => r.text))
  const totalWords = rows.reduce((a, r) => a + textStats(r.text).words, 0)
  const versions = new Map<string, number>()
  for (const r of rows) versions.set(r.context, (versions.get(r.context) ?? 0) + 1)
  return (
    <div className="py-3">
      <Link to="/progress" className="text-sm text-zinc-500">
        ← Progreso
      </Link>
      <PageHeader title="Mis textos" subtitle="Todo lo que has escrito en lecciones, lecturas y exámenes" />
      {rows.length === 0 ? (
        <Notice>Aún no has escrito textos. Aparecerán aquí cuando escribas en la producción de una lección, el resumen de una lectura o el examen.</Notice>
      ) : (
        <>
          <Card className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span>Textos escritos</span>
              <span className="tabular-nums">{rows.length}</span>
            </div>
            <div className="flex justify-between">
              <span>Palabras en total</span>
              <span className="tabular-nums">{totalWords}</span>
            </div>
            {trend ? (
              <>
                <div className="flex justify-between">
                  <span>Largo medio: primeros → últimos</span>
                  <span className="tabular-nums">
                    {trend.firstAvgWords} → {trend.lastAvgWords} palabras
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Conectores por texto</span>
                  <span className="tabular-nums">
                    {trend.firstAvgConnectors} → {trend.lastAvgConnectors}
                  </span>
                </div>
                <p className="text-xs text-zinc-500">
                  Compara tus {trend.group} primeros textos con tus {trend.group} últimos. Textos más largos y con más conectores (because, however, although…) son señal de avance hacia B1–B2.
                </p>
              </>
            ) : (
              <p className="text-xs text-zinc-500">Con 4 textos o más verás cómo cambian tus textos con el tiempo.</p>
            )}
            <p className="text-xs text-zinc-500">Son medidas automáticas simples, no una corrección de gramática: la app no corrige textos libres sin IA.</p>
          </Card>
          <SectionTitle>Del más reciente al más antiguo</SectionTitle>
          <div className="space-y-2">
            {[...rows].reverse().map((w) => (
              <Entry key={w.id} w={w} versions={versions.get(w.context) ?? 1} />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
