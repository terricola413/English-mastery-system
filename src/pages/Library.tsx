import { useLiveQuery } from 'dexie-react-hooks'
import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { VocabCard } from '../components/activities/VocabCard'
import { Badge, Button, Card, Notice, PageHeader, cx } from '../components/ui'
import { GRAMMAR } from '../content/grammar'
import { LISTENING } from '../content/listening'
import { READING } from '../content/reading'
import type { Cefr } from '../content/types'
import { VOCAB } from '../content/vocab'
import { SOUNDS } from '../content/pronunciation'
import { PHRASE_PACKS } from '../content/phrasebook'
import { SoundBadge } from './Pronunciation'
import { VerbList } from './Verbs'
import { db, type BlockType } from '../db/db'
import { addVocabCard } from '../db/repo'
import { createFreeSession } from '../db/sessions'
import { LEVEL_DIFFICULTY } from '../engine/rating'
import { dictationId } from '../engine/dictation'

const TABS = [
  { id: 'listening', label: 'Audios' },
  { id: 'dictation', label: 'Dictados' },
  { id: 'reading', label: 'Lecturas' },
  { id: 'grammar', label: 'Gramática' },
  { id: 'vocab', label: 'Palabras' },
  { id: 'sounds', label: 'Sonidos' },
  { id: 'phrases', label: 'Frases' },
  { id: 'verbs', label: 'Verbos' },
] as const
type Tab = (typeof TABS)[number]['id']

const LEVELS: Cefr[] = ['A1', 'A2', 'A2+', 'B1', 'B1+', 'B2']

const ACCENT_LABEL: Record<string, string> = { 'en-US': '🇺🇸', 'en-GB': '🇬🇧', 'en-AU': '🇦🇺', 'en-IN': '🇮🇳' }

function LevelFilter({ value, onChange, levels }: { value: Cefr | 'all'; onChange: (v: Cefr | 'all') => void; levels: Cefr[] }) {
  return (
    <div className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
      {(['all', ...levels] as const).map((l) => (
        <button
          key={l}
          onClick={() => onChange(l)}
          className={cx(
            'shrink-0 rounded-full px-3 py-1 text-xs font-medium ring-1',
            value === l ? 'bg-accent-600 text-white ring-accent-600' : 'bg-white text-zinc-600 ring-zinc-200 dark:bg-zinc-900 dark:text-zinc-300 dark:ring-zinc-700',
          )}
        >
          {l === 'all' ? 'Todos' : l}
        </button>
      ))}
    </div>
  )
}

function Row({ title, sub, badges, onClick }: { title: string; sub?: string; badges: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex w-full items-center justify-between gap-3 py-3 text-left">
      <div className="min-w-0">
        <p className="truncate font-medium">{title}</p>
        {sub && <p className="truncate text-xs text-zinc-500">{sub}</p>}
      </div>
      <div className="flex shrink-0 items-center gap-1.5">{badges}</div>
    </button>
  )
}

function useStart() {
  const nav = useNavigate()
  const [busy, setBusy] = useState(false)
  return async (type: BlockType, id: string, minutes: number) => {
    if (busy) return
    setBusy(true)
    try {
      const s = await createFreeSession(type, id, minutes)
      nav(`/session/${s.id}`)
    } finally {
      setBusy(false)
    }
  }
}

function levelsIn(items: { level: Cefr }[]) {
  const set = new Set(items.map((i) => i.level))
  return LEVELS.filter((l) => set.has(l))
}

function ContentList({ kind }: { kind: 'listening' | 'reading' }) {
  const start = useStart()
  const [level, setLevel] = useState<Cefr | 'all'>('all')
  const progress = useLiveQuery(() => db.contentProgress.where('kind').equals(kind).toArray(), [kind])
  const map = new Map((progress ?? []).map((p) => [p.id, p]))
  const items = kind === 'listening' ? LISTENING : READING
  const sorted = [...items].sort((a, b) => LEVEL_DIFFICULTY[a.level] - LEVEL_DIFFICULTY[b.level])
  const shown = sorted.filter((i) => level === 'all' || i.level === level)
  const done = items.filter((i) => map.has(i.id)).length
  return (
    <>
      <p className="mb-2 text-sm text-zinc-500">
        {done} de {items.length} {kind === 'listening' ? 'audios escuchados' : 'lecturas hechas'}
      </p>
      <LevelFilter value={level} onChange={setLevel} levels={levelsIn(items)} />
      <Card className="divide-y divide-zinc-100 py-0 dark:divide-zinc-800">
        {shown.map((i) => {
          const p = map.get(i.id)
          const sub =
            'speakers' in i
              ? `${i.situation} · ${[...new Set(Object.values(i.speakers))].map((a) => ACCENT_LABEL[a] ?? a).join(' ')}`
              : i.kind
          return (
            <Row
              key={i.id}
              title={i.title}
              sub={sub}
              onClick={() => void start(kind, i.id, kind === 'listening' ? 12 : 10)}
              badges={
                <>
                  <Badge>{i.level}</Badge>
                  {p ? <Badge tone={p.bestScore >= 0.8 ? 'green' : 'amber'}>{Math.round(p.bestScore * 100)}%</Badge> : <Badge tone="accent">Nuevo</Badge>}
                </>
              }
            />
          )
        })}
      </Card>
    </>
  )
}

function GrammarList() {
  const start = useStart()
  const [open, setOpen] = useState<string | null>(null)
  const topics = useLiveQuery(() => db.topicProgress.toArray(), [])
  const grammarRating = useLiveQuery(() => db.skills.get('grammar'), [])
  const map = new Map((topics ?? []).map((t) => [t.topicId, t]))
  const rating = grammarRating?.rating ?? 30
  return (
    <>
      <p className="mb-3 text-sm text-zinc-500">Toca un tema para estudiarlo cuando quieras. Tu sesión diaria sigue su propia ruta.</p>
      <Card className="divide-y divide-zinc-100 py-0 dark:divide-zinc-800">
        {GRAMMAR.map((t) => {
          const p = map.get(t.id)
          const isOpen = open === t.id
          return (
            <div key={t.id}>
              <Row
                title={t.title}
                sub={t.titleEs}
                onClick={() => setOpen(isOpen ? null : t.id)}
                badges={
                  <>
                    <Badge>{t.level}</Badge>
                    {p?.mastered ? (
                      <Badge tone="green">Superado</Badge>
                    ) : p ? (
                      <Badge tone="amber">{Math.round(p.bestScore * 100)}%</Badge>
                    ) : null}
                  </>
                }
              />
              {isOpen && (
                <div className="space-y-2 pb-4">
                  <p className="text-sm">{t.objective}</p>
                  {LEVEL_DIFFICULTY[t.level] > rating + 25 && (
                    <Notice tone="amber">Este tema está por encima de tu nivel actual. Puedes hacerlo, pero quizá te cueste.</Notice>
                  )}
                  <div className="flex gap-2">
                    <Button className="flex-1" onClick={() => void start('lesson', t.id, 15)}>
                      Lección completa
                    </Button>
                    <Button variant="secondary" className="flex-1" onClick={() => void start('speaking', t.id, 10)}>
                      Practicar hablando
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </Card>
    </>
  )
}

function VocabList() {
  const [q, setQ] = useState('')
  const [topic, setTopic] = useState('all')
  const [level, setLevel] = useState<Cefr | 'all'>('all')
  const [open, setOpen] = useState<string | null>(null)
  const [limit, setLimit] = useState(40)
  const cards = useLiveQuery(() => db.cards.where('kind').equals('vocab').toArray(), [])
  const inDeck = new Map((cards ?? []).map((c) => [c.ref, c]))
  const topicsList = useMemo(() => [...new Set(VOCAB.map((v) => v.topic))].sort(), [])
  const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  const nq = norm(q.trim())
  const shown = VOCAB.filter(
    (v) =>
      (topic === 'all' || v.topic === topic) &&
      (level === 'all' || v.level === level) &&
      (!nq || norm(v.en).includes(nq) || norm(v.es).includes(nq)),
  ).sort((a, b) => LEVEL_DIFFICULTY[a.level] - LEVEL_DIFFICULTY[b.level] || a.en.localeCompare(b.en))
  return (
    <>
      <p className="mb-2 text-sm text-zinc-500">
        {VOCAB.length} palabras y frases · {inDeck.size} en tus repasos
      </p>
      <input
        type="search"
        value={q}
        onChange={(e) => {
          setQ(e.target.value)
          setLimit(40)
        }}
        placeholder="Buscar en inglés o español…"
        className="mb-2 w-full rounded-xl bg-white px-3 py-2.5 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
      />
      <select
        value={topic}
        onChange={(e) => setTopic(e.target.value)}
        aria-label="Tema"
        className="mb-2 w-full rounded-xl bg-white px-3 py-2.5 text-[1rem] ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700"
      >
        <option value="all">Todos los temas</option>
        {topicsList.map((t) => (
          <option key={t} value={t}>
            {t}
          </option>
        ))}
      </select>
      <LevelFilter value={level} onChange={setLevel} levels={levelsIn(VOCAB)} />
      {shown.length === 0 ? (
        <p className="py-6 text-center text-sm text-zinc-500">No hay resultados.</p>
      ) : (
        <Card className="divide-y divide-zinc-100 py-0 dark:divide-zinc-800">
          {shown.slice(0, limit).map((v) => {
            const c = inDeck.get(v.id)
            const isOpen = open === v.id
            return (
              <div key={v.id}>
                <Row
                  title={v.en}
                  sub={v.es}
                  onClick={() => setOpen(isOpen ? null : v.id)}
                  badges={
                    <>
                      <Badge>{v.level}</Badge>
                      {c && <Badge tone={c.interval >= 21 ? 'green' : 'accent'}>{c.interval >= 21 ? 'Dominada' : 'En repaso'}</Badge>}
                    </>
                  }
                />
                {isOpen && (
                  <div className="space-y-2 pb-4">
                    <VocabCard v={v} />
                    {c ? (
                      <p className="text-center text-xs text-zinc-500">Ya está en tus repasos.</p>
                    ) : (
                      <Button full variant="secondary" onClick={() => void addVocabCard(v.id)}>
                        + Añadir a mis repasos
                      </Button>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </Card>
      )}
      {shown.length > limit && (
        <Button full variant="secondary" className="mt-3" onClick={() => setLimit(limit + 40)}>
          Ver más ({shown.length - limit})
        </Button>
      )}
    </>
  )
}

function SoundList() {
  const nav = useNavigate()
  const progress = useLiveQuery(() => db.contentProgress.where('kind').equals('pronunciation').toArray(), [])
  const map = new Map((progress ?? []).map((p) => [p.id, p]))
  return (
    <>
      <p className="mb-3 text-sm text-zinc-500">
        Los sonidos del inglés que más cuestan a un hispanohablante. Cada práctica: entrenas el oído, lo dices con el micrófono y repites frases.
      </p>
      <Card className="divide-y divide-zinc-100 py-0 dark:divide-zinc-800">
        {SOUNDS.map((s) => (
          <Row
            key={s.id}
            title={s.title}
            sub={s.titleEs}
            onClick={() => nav(`/pronunciation/${s.id}`)}
            badges={
              <>
                <Badge>{s.level}</Badge>
                <SoundBadge score={map.get(s.id)?.bestScore} />
              </>
            }
          />
        ))}
      </Card>
    </>
  )
}

function PhraseList() {
  const nav = useNavigate()
  const progress = useLiveQuery(() => db.contentProgress.where('kind').equals('phrases').toArray(), [])
  const map = new Map((progress ?? []).map((p) => [p.id, p]))
  return (
    <>
      <p className="mb-3 text-sm text-zinc-500">
        Frases listas para situaciones reales. Escúchalas, guárdalas en tus repasos y practica decirlas en inglés.
      </p>
      <Card className="divide-y divide-zinc-100 py-0 dark:divide-zinc-800">
        {PHRASE_PACKS.map((p) => {
          const pr = map.get(p.id)
          return (
            <Row
              key={p.id}
              title={`${p.emoji} ${p.titleEs}`}
              sub={`${p.title} · ${p.phrases.length} frases`}
              onClick={() => nav(`/phrases/${p.id}`)}
              badges={
                <>
                  <Badge>{p.level}</Badge>
                  {pr ? <Badge tone={pr.bestScore >= 0.8 ? 'green' : 'amber'}>{Math.round(pr.bestScore * 100)}%</Badge> : <Badge tone="accent">Nuevo</Badge>}
                </>
              }
            />
          )
        })}
      </Card>
    </>
  )
}

function DictationList() {
  const nav = useNavigate()
  const [level, setLevel] = useState<Cefr | 'all'>('all')
  const progress = useLiveQuery(() => db.contentProgress.where('kind').equals('dictation').toArray(), [])
  const map = new Map((progress ?? []).map((p) => [p.id, p]))
  const sorted = [...LISTENING].sort((a, b) => LEVEL_DIFFICULTY[a.level] - LEVEL_DIFFICULTY[b.level])
  const shown = sorted.filter((i) => level === 'all' || i.level === level)
  return (
    <>
      <p className="mb-2 text-sm text-zinc-500">
        Escucha frases de los audios y escríbelas. Verás qué palabras captaste y cuáles se te escaparon. {map.size} de {LISTENING.length} hechos.
      </p>
      <LevelFilter value={level} onChange={setLevel} levels={levelsIn(LISTENING)} />
      <Card className="divide-y divide-zinc-100 py-0 dark:divide-zinc-800">
        {shown.map((i) => {
          const p = map.get(dictationId(i.id))
          return (
            <Row
              key={i.id}
              title={i.title}
              sub={`${i.situation} · ${[...new Set(Object.values(i.speakers))].map((a) => ACCENT_LABEL[a] ?? a).join(' ')}`}
              onClick={() => nav(`/dictation/${i.id}`)}
              badges={
                <>
                  <Badge>{i.level}</Badge>
                  {p ? <Badge tone={p.bestScore >= 0.8 ? 'green' : 'amber'}>{Math.round(p.bestScore * 100)}%</Badge> : <Badge tone="accent">Nuevo</Badge>}
                </>
              }
            />
          )
        })}
      </Card>
    </>
  )
}

export default function Library() {
  const [params, setParams] = useSearchParams()
  const tab = (TABS.find((t) => t.id === params.get('tab'))?.id ?? 'listening') as Tab
  return (
    <div className="py-3">
      <PageHeader title="Biblioteca" subtitle="Elige lo que quieras practicar" />
      <div className="mb-4 grid grid-cols-4 gap-1 rounded-xl bg-zinc-100 p-1 dark:bg-zinc-900">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setParams({ tab: t.id }, { replace: true })}
            className={cx(
              'rounded-lg py-1.5 text-[0.8125rem] font-medium',
              tab === t.id ? 'bg-white shadow-sm dark:bg-zinc-800' : 'text-zinc-500',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tab === 'listening' && <ContentList kind="listening" />}
      {tab === 'reading' && <ContentList kind="reading" />}
      {tab === 'grammar' && <GrammarList />}
      {tab === 'vocab' && <VocabList />}
      {tab === 'sounds' && <SoundList />}
      {tab === 'dictation' && <DictationList />}
      {tab === 'phrases' && <PhraseList />}
      {tab === 'verbs' && <VerbList />}
    </div>
  )
}
