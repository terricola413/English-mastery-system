import { useLiveQuery } from 'dexie-react-hooks'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { Badge, Button, Card, IdleBanner, Notice, ProgressBar, cx } from '../components/ui'
import { GROUP_INFO, IRREGULARS, verbLine, type IrregularVerb, type VerbGroup } from '../content/irregulars'
import { db } from '../db/db'
import { addPhraseCard, recordAttempt, recordContent } from '../db/repo'
import { normalize, shuffle } from '../engine/answer'
import { difficultyOf } from '../engine/rating'
import { formatMinutes } from '../engine/stats'
import { useStudyTimer } from '../hooks/useStudyTimer'
import { speak, stopSpeaking } from '../speech/tts'

export const VERB_PRACTICE = 10
const GROUPS: VerbGroup[] = ['AAA', 'ABB', 'ABA', 'ABC']
export const verbCardKey = (v: IrregularVerb) => `verb:${v.base}`
const sayVerb = (v: IrregularVerb) => void speak(`${v.base}. ${v.past[0]}. ${v.pp[0]}.`, { rate: 0.8 }).catch(() => {})

export function checkVerb(v: IrregularVerb, past: string, pp: string) {
  const ok = (given: string, list: string[]) => list.map((x) => normalize(x)).includes(normalize(given))
  return { past: ok(past, v.past), pp: ok(pp, v.pp) }
}

/** List of irregular verbs grouped by pattern (shown in the Library). */
export function VerbList() {
  const nav = useNavigate()
  const [open, setOpen] = useState<VerbGroup | null>('ABC')
  const progress = useLiveQuery(() => db.contentProgress.where('kind').equals('verbs').toArray(), [])
  const map = new Map((progress ?? []).map((p) => [p.id, p]))
  return (
    <>
      <p className="mb-3 text-sm text-zinc-500">
        {IRREGULARS.length} verbos irregulares, agrupados por cómo cambian. Toca un verbo para escuchar sus tres formas.
      </p>
      <div className="space-y-2">
        {GROUPS.map((g) => {
          const verbs = IRREGULARS.filter((v) => v.group === g)
          const p = map.get(`verbs-${g}`)
          return (
            <Card key={g} className="p-0">
              <button className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left" onClick={() => setOpen(open === g ? null : g)}>
                <span>
                  <span className="font-medium">{GROUP_INFO[g].title}</span>
                  <span className="block text-xs text-zinc-500">{GROUP_INFO[g].tip}</span>
                </span>
                <span className="flex shrink-0 items-center gap-1.5">
                  <Badge>{verbs.length}</Badge>
                  {p && <Badge tone={p.bestScore >= 0.8 ? 'green' : 'amber'}>{Math.round(p.bestScore * 100)}%</Badge>}
                </span>
              </button>
              {open === g && (
                <div className="space-y-2 px-4 pb-4">
                  <div className="divide-y divide-zinc-100 dark:divide-zinc-800">
                    {verbs.map((v) => (
                      <button key={v.base} className="flex w-full items-center justify-between gap-3 py-2 text-left" onClick={() => sayVerb(v)}>
                        <span>
                          <span className="font-medium">{v.base}</span> – {v.past.join('/')} – {v.pp.join('/')}
                          <span className="block text-xs text-zinc-500">{v.es}</span>
                        </span>
                        <span className="text-accent-600">🔊</span>
                      </button>
                    ))}
                  </div>
                  <Button full onClick={() => nav(`/verbs/${g}`)}>
                    Practicar este grupo
                  </Button>
                </div>
              )}
            </Card>
          )
        })}
        <Button full variant="secondary" onClick={() => nav('/verbs/mix')}>
          Practicar una mezcla de todos
        </Button>
      </div>
    </>
  )
}

function VerbQuestion({ v, n, total, onDone }: { v: IrregularVerb; n: number; total: number; onDone: (ok: { past: boolean; pp: boolean }, given: { past: string; pp: string }) => void }) {
  const [past, setPast] = useState('')
  const [pp, setPp] = useState('')
  const [res, setRes] = useState<{ past: boolean; pp: boolean } | null>(null)
  const ppRef = useRef<HTMLInputElement>(null)
  const check = () => {
    const r = checkVerb(v, past, pp)
    setRes(r)
    sayVerb(v)
  }
  const input = 'w-full rounded-xl bg-white px-4 py-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 disabled:opacity-80 dark:bg-zinc-900 dark:ring-zinc-700'
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <ProgressBar value={n / total} className="flex-1" />
        <span className="text-xs tabular-nums text-zinc-500">
          {n + 1}/{total}
        </span>
      </div>
      <div className="text-center">
        <p className="text-3xl font-semibold">{v.base}</p>
        <p className="mt-1 text-sm text-zinc-500">{v.es}</p>
      </div>
      <form
        className="space-y-2"
        onSubmit={(e) => {
          e.preventDefault()
          if (!res && past.trim() && pp.trim()) check()
        }}
      >
        <label className="block text-xs font-medium text-zinc-500">
          Pasado (ayer…)
          <input
            autoFocus
            value={past}
            disabled={!!res}
            onChange={(e) => setPast(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !pp) {
                e.preventDefault()
                ppRef.current?.focus()
              }
            }}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className={cx(input, 'mt-1', res && (res.past ? 'ring-2 !ring-emerald-500' : 'ring-2 !ring-rose-500'))}
          />
        </label>
        <label className="block text-xs font-medium text-zinc-500">
          Participio (I have…)
          <input
            ref={ppRef}
            value={pp}
            disabled={!!res}
            onChange={(e) => setPp(e.target.value)}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className={cx(input, 'mt-1', res && (res.pp ? 'ring-2 !ring-emerald-500' : 'ring-2 !ring-rose-500'))}
          />
        </label>
        {!res && (
          <div className="flex gap-2 pt-1">
            <Button type="button" variant="ghost" onClick={() => { setRes({ past: false, pp: false }); sayVerb(v) }}>
              No sé
            </Button>
            <Button type="submit" className="flex-1" disabled={!past.trim() || !pp.trim()}>
              Comprobar
            </Button>
          </div>
        )}
      </form>
      {res && (
        <div className="space-y-3">
          <div className={cx('rounded-xl p-4 text-sm', res.past && res.pp ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-500/10 dark:text-emerald-200' : 'bg-rose-50 text-rose-900 dark:bg-rose-500/10 dark:text-rose-200')}>
            <p className="font-semibold">{res.past && res.pp ? '¡Correcto!' : 'Las formas son:'}</p>
            <p className="mt-1 text-lg">
              {v.base} – <strong>{v.past.join(' / ')}</strong> – <strong>{v.pp.join(' / ')}</strong>
            </p>
            <p className="mt-1 opacity-90">{v.example}</p>
          </div>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={() => sayVerb(v)}>
              🔊
            </Button>
            <Button className="flex-1" onClick={() => onDone(res, { past: past.trim(), pp: pp.trim() })}>
              {n + 1 < total ? 'Siguiente' : 'Ver resultado'}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

export default function VerbPractice() {
  const { group = 'mix' } = useParams()
  const nav = useNavigate()
  const set = useMemo(() => shuffle(group === 'mix' ? IRREGULARS : IRREGULARS.filter((v) => v.group === group)).slice(0, VERB_PRACTICE), [group])
  const [i, setI] = useState(0)
  const [done, setDone] = useState(false)
  const results = useRef<{ v: IrregularVerb; ok: boolean }[]>([])
  const timer = useStudyTimer('verbs', !done)
  useEffect(() => () => stopSpeaking(), [])
  const title = group === 'mix' ? 'Mezcla de todos' : GROUP_INFO[group as VerbGroup]?.title ?? 'Verbos'
  const okCount = results.current.filter((r) => r.ok).length

  return (
    <div className="py-3">
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
        <div className="flex items-center justify-between">
          <Link to="/library?tab=verbs" className="text-sm text-zinc-500">
            ← Verbos
          </Link>
          <span className={cx('text-xs tabular-nums', timer.idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
            {timer.idle ? '⏸ ' : ''}
            {formatMinutes(timer.seconds)}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium">
          Verbos irregulares <span className="font-normal text-zinc-500">· {title}</span>
        </p>
        {timer.idle && (
          <div className="mt-2">
            <IdleBanner minutes={timer.threshold / 60} />
          </div>
        )}
      </div>
      {!done ? (
        <Card>
          <VerbQuestion
            key={i}
            v={set[i]}
            n={i}
            total={set.length}
            onDone={async (r, given) => {
              const v = set[i]
              const ok = r.past && r.pp
              results.current.push({ v, ok })
              const diff = difficultyOf(v.level)
              await recordAttempt({ skill: 'grammar', itemId: `verb:${v.base}:past`, difficulty: diff, score: r.past ? 1 : 0, correct: r.past, source: 'session', tag: 'past_irregular', given: given.past, expected: v.past[0] })
              await recordAttempt({ skill: 'grammar', itemId: `verb:${v.base}:pp`, difficulty: diff, score: r.pp ? 1 : 0, correct: r.pp, source: 'session', tag: 'pp_participle', given: given.pp, expected: v.pp[0] })
              if (!ok) await addPhraseCard(verbCardKey(v), { en: verbLine(v), es: v.es, example: v.example })
              if (i + 1 < set.length) setI(i + 1)
              else {
                await recordContent(group === 'mix' ? 'verbs-mix' : `verbs-${group}`, 'verbs', results.current.filter((x) => x.ok).length / results.current.length)
                setDone(true)
              }
            }}
          />
        </Card>
      ) : (
        <div className="space-y-4 py-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {okCount}/{results.current.length} verbos perfectos
          </h1>
          <Card className="space-y-1.5 text-sm">
            {results.current.map((r) => (
              <p key={r.v.base} className={r.ok ? '' : 'text-rose-700 dark:text-rose-300'}>
                {r.ok ? '✓' : '✗'} {verbLine(r.v)}
              </p>
            ))}
          </Card>
          <Notice tone={okCount / results.current.length >= 0.8 ? 'accent' : 'amber'}>
            {results.current.some((r) => !r.ok)
              ? 'Los verbos que fallaste se añadieron a tus repasos. Dilos en voz alta tres veces: “go, went, gone”.'
              : '¡Perfecto! Prueba otro grupo o la mezcla.'}
          </Notice>
          <Button full onClick={() => nav('/library?tab=verbs')}>
            Volver a Verbos
          </Button>
        </div>
      )}
    </div>
  )
}
