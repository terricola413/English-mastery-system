import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { SpeakButton } from '../components/activities/SpeakButton'
import { SayIt } from '../components/activities/SpeechPractice'
import { VoiceCompare } from '../components/activities/VoiceCompare'
import { Badge, Button, Card, IdleBanner, Notice, ProgressBar, cx } from '../components/ui'
import { PHRASE_PACK_BY_ID, type Phrase } from '../content/phrasebook'
import { db } from '../db/db'
import { addPhraseCard, recordAttempt, recordContent } from '../db/repo'
import { shuffle } from '../engine/answer'
import { difficultyOf } from '../engine/rating'
import { formatMinutes } from '../engine/stats'
import { useStudyTimer } from '../hooks/useStudyTimer'
import { stopSpeaking } from '../speech/tts'

export const PRACTICE_PHRASES = 6
const cardKey = (packId: string, p: Phrase) => `${packId}:${p.en}`

export default function Phrases() {
  const { id = '' } = useParams()
  const nav = useNavigate()
  const pack = PHRASE_PACK_BY_ID.get(id)
  const [step, setStep] = useState<'learn' | 'practice' | 'result'>('learn')
  const [i, setI] = useState(0)
  const [added, setAdded] = useState<Set<string>>(new Set())
  const results = useRef<{ p: Phrase; ok: boolean }[]>([])
  const practice = useMemo(() => (pack ? shuffle(pack.phrases).slice(0, PRACTICE_PHRASES) : []), [pack])
  const timer = useStudyTimer('phrases', step !== 'result')
  useEffect(() => () => stopSpeaking(), [])
  useEffect(() => {
    if (!pack) return
    void db.cards
      .where('id')
      .anyOf(pack.phrases.map((p) => `p:${cardKey(pack.id, p)}`))
      .primaryKeys()
      .then((keys) => setAdded(new Set(keys.map((k) => String(k).slice(2)))))
  }, [pack])

  if (!pack) return <p className="py-10 text-center text-sm text-zinc-500">Paquete no encontrado.</p>

  const addCard = async (p: Phrase) => {
    await addPhraseCard(cardKey(pack.id, p), { en: p.en, es: p.es, example: p.en })
    setAdded((s) => new Set(s).add(cardKey(pack.id, p)))
  }
  const ok = results.current.filter((r) => r.ok).length

  return (
    <div className="py-3">
      <div className="sticky top-0 z-10 -mx-4 mb-4 bg-zinc-50/90 px-4 pb-3 pt-2 backdrop-blur dark:bg-zinc-950/90">
        <div className="flex items-center justify-between">
          <Link to="/library?tab=phrases" className="text-sm text-zinc-500">
            ← Frases
          </Link>
          <span className={cx('text-xs tabular-nums', timer.idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
            {timer.idle ? '⏸ ' : ''}
            {formatMinutes(timer.seconds)}
          </span>
        </div>
        <p className="mt-2 text-sm font-medium">
          {pack.emoji} {pack.titleEs}{' '}
          <span className="font-normal text-zinc-500">· {step === 'learn' ? 'Aprende' : step === 'practice' ? 'Dilo en inglés' : 'Resultado'}</span>
        </p>
        {timer.idle && (
          <div className="mt-2">
            <IdleBanner minutes={timer.threshold / 60} />
          </div>
        )}
      </div>

      {step === 'learn' && (
        <div className="space-y-4">
          <div>
            <div className="flex gap-1.5">
              <Badge tone="accent">{pack.level}</Badge>
              <Badge>{pack.phrases.length} frases</Badge>
            </div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">{pack.title}</h1>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">{pack.intro}</p>
          </div>
          <Card className="divide-y divide-zinc-100 py-0 dark:divide-zinc-800">
            {pack.phrases.map((p) => {
              const k = cardKey(pack.id, p)
              return (
                <div key={p.en} className="space-y-1.5 py-3">
                  <p className="text-[16px] font-medium">{p.en}</p>
                  <p className="text-sm text-zinc-500">{p.es}</p>
                  {p.note && <p className="text-xs text-accent-700 dark:text-accent-400">💡 {p.note}</p>}
                  <div className="flex flex-wrap items-center gap-2 pt-0.5">
                    <SpeakButton text={p.en} rate={0.85} label="Lento" />
                    <SpeakButton text={p.en} label="Normal" />
                    <VoiceCompare text={p.en} compact />
                    <button
                      className="ml-auto h-9 rounded-full px-3 text-sm text-accent-700 ring-1 ring-accent-200 disabled:text-zinc-400 disabled:ring-zinc-200 dark:text-accent-400 dark:ring-accent-500/40 dark:disabled:ring-zinc-700"
                      disabled={added.has(k)}
                      onClick={() => void addCard(p)}
                    >
                      {added.has(k) ? 'En repasos ✓' : '+ Repaso'}
                    </button>
                  </div>
                </div>
              )
            })}
          </Card>
          <Button
            full
            variant="secondary"
            disabled={pack.phrases.every((p) => added.has(cardKey(pack.id, p)))}
            onClick={async () => {
              for (const p of pack.phrases) if (!added.has(cardKey(pack.id, p))) await addCard(p)
            }}
          >
            Añadir todas a mis repasos
          </Button>
          <Button full onClick={() => setStep('practice')}>
            Practicar: decirlas en inglés
          </Button>
        </div>
      )}

      {step === 'practice' && (
        <Card>
          <div className="mb-4 flex items-center gap-3">
            <ProgressBar value={i / practice.length} className="flex-1" />
            <span className="text-xs tabular-nums text-zinc-500">
              {i + 1}/{practice.length}
            </span>
          </div>
          <SayIt
            key={i}
            es={practice[i].es}
            answers={[practice[i].en.replace(/[.!?]$/, ''), ...(practice[i].alt ?? [])]}
            onDone={async (r) => {
              const p = practice[i]
              results.current.push({ p, ok: r.correct })
              await recordAttempt({
                skill: r.mode === 'voice' ? 'speaking' : 'writing',
                itemId: `${pack.id}:${p.en}`,
                difficulty: difficultyOf(pack.level),
                score: r.correct ? 1 : 0,
                correct: r.correct,
                source: 'session',
                given: r.given,
                expected: p.en,
              })
              if (!r.correct) await addCard(p)
              if (i + 1 < practice.length) setI(i + 1)
              else {
                const score = results.current.filter((x) => x.ok).length / results.current.length
                await recordContent(pack.id, 'phrases', score)
                setStep('result')
              }
            }}
          />
        </Card>
      )}

      {step === 'result' && (
        <div className="space-y-4 py-2">
          <h1 className="text-2xl font-semibold tracking-tight">
            {ok}/{results.current.length} frases bien dichas
          </h1>
          <Card className="space-y-1.5 text-sm">
            {results.current.map((r) => (
              <p key={r.p.en}>
                {r.ok ? '✓' : '✗'} {r.p.en}
              </p>
            ))}
          </Card>
          <Notice tone={ok / results.current.length >= 0.8 ? 'accent' : 'amber'}>
            {results.current.some((r) => !r.ok)
              ? 'Las frases que fallaste se añadieron a tus repasos para que vuelvan en los próximos días.'
              : '¡Perfecto! Vuelve en unos días para comprobar que las recuerdas.'}
          </Notice>
          <Button full onClick={() => nav('/library?tab=phrases')}>
            Volver a Frases
          </Button>
        </div>
      )}
    </div>
  )
}
