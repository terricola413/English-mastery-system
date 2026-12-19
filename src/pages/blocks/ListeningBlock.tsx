import { useEffect, useRef, useState } from 'react'
import { ExerciseRunner } from '../../components/activities/ExerciseRunner'
import { Shadow } from '../../components/activities/SpeechPractice'
import { TapWords, WordSheet, type TapSelection } from '../../components/activities/TapText'
import { Badge, Button, Card, Notice, cx } from '../../components/ui'
import { LISTENING_BY_ID } from '../../content/listening'
import { addPhraseCard, getSkills, recordAttempt, recordContent } from '../../db/repo'
import { checkAnswer } from '../../engine/answer'
import { LEVEL_DIFFICULTY } from '../../engine/rating'
import { useProfile } from '../../hooks/useData'
import { speak, speakDialogue, stopSpeaking, ttsSupported } from '../../speech/tts'
import type { BlockProps } from './types'

const STEPS = [
  'Escucha sin texto',
  'Preguntas',
  '¿Qué no entendiste?',
  'Transcripción',
  'Vocabulario',
  'Escucha otra vez',
  'Shadowing',
  'Compruébalo sin ayuda',
]
const SPEEDS = [0.75, 0.9, 1, 1.15]
const ACCENT_LABEL = { 'en-US': 'EE. UU.', 'en-GB': 'Reino Unido', 'en-AU': 'Australia', 'en-IN': 'India' }

function Player({ id, rate, onPlayed }: { id: string; rate: number; onPlayed?: () => void }) {
  const item = LISTENING_BY_ID.get(id)!
  const [line, setLine] = useState(-1)
  const [playing, setPlaying] = useState(false)
  const handle = useRef<{ cancel: () => void } | null>(null)
  useEffect(() => () => handle.current?.cancel(), [])
  return (
    <div className="rounded-xl bg-accent-50 p-4 dark:bg-accent-500/10">
      <div className="flex items-center gap-3">
        <Button
          onClick={async () => {
            if (playing) {
              handle.current?.cancel()
              setPlaying(false)
              setLine(-1)
              return
            }
            setPlaying(true)
            const h = speakDialogue(item.lines, item.speakers, rate, setLine)
            handle.current = h
            await h.done
            setPlaying(false)
            onPlayed?.()
          }}
        >
          {playing ? 'Detener' : 'Reproducir'}
        </Button>
        <span className="text-sm text-accent-700 dark:text-accent-400">
          {playing && line >= 0 ? `${item.lines[line].speaker} · frase ${line + 1}/${item.lines.length}` : `${item.lines.length} frases · velocidad ${rate}×`}
        </span>
      </div>
    </div>
  )
}

export function ListeningBlock({ block, sessionId, onComplete }: BlockProps) {
  const item = LISTENING_BY_ID.get(block.contentId!)!
  const profile = useProfile()
  const [step, setStep] = useState(0)
  const [rate, setRate] = useState<number | null>(null)
  const [played, setPlayed] = useState(0)
  const [notUnderstood, setNotUnderstood] = useState<number[]>([])
  const [showEs, setShowEs] = useState<Set<number>>(new Set())
  const [wordSel, setWordSel] = useState<TapSelection | null>(null)
  const [added, setAdded] = useState<Set<string>>(new Set())
  const [shadowIdx, setShadowIdx] = useState(0)
  const [gapIdx, setGapIdx] = useState(0)
  const [gapText, setGapText] = useState('')
  const [gapRes, setGapRes] = useState<boolean | null>(null)
  const score = useRef({ ok: 0, total: 0 })
  const diff = LEVEL_DIFFICULTY[item.level]

  useEffect(() => {
    // Start slower when the audio is above the learner's current listening estimate
    void getSkills().then((s) => setRate((r) => r ?? (s.listening.rating + 4 < diff ? 0.9 : 1)))
    return () => stopSpeaking()
  }, [diff])

  if (!ttsSupported())
    return (
      <div className="space-y-3">
        <Notice tone="amber">
          Este navegador no tiene síntesis de voz, así que no hay audio disponible. No simularé el ejercicio: abre la app en Safari (iPhone) o
          Chrome para hacer listening.
        </Notice>
        <Button full onClick={() => onComplete({ skipped: true })}>
          Saltar este bloque
        </Button>
      </div>
    )

  const r = (rate ?? 1) * (profile?.voiceRate ?? 1)
  const next = () => setStep((s) => s + 1)
  const gap = item.gaps[gapIdx]

  return (
    <div className="space-y-4">
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tone="accent">{item.level}</Badge>
          {Object.entries(item.speakers).map(([n, a]) => (
            <Badge key={n}>
              {n}: {ACCENT_LABEL[a]}
            </Badge>
          ))}
        </div>
        <h2 className="mt-2 text-xl font-semibold">{item.title}</h2>
        <p className="text-sm text-zinc-500">{item.situation}</p>
        <p className="mt-3 text-xs font-medium text-accent-600 dark:text-accent-400">
          Paso {step + 1}/8 · {STEPS[step]}
        </p>
      </div>

      {step === 0 && (
        <Card className="space-y-4">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Escucha la conversación completa sin leer. No te preocupes si no entiendes todo: intenta captar quién habla, dónde están y qué
            quieren.
          </p>
          <div>
            <p className="mb-1.5 text-xs text-zinc-500">Velocidad</p>
            <div className="flex gap-2">
              {SPEEDS.map((s) => (
                <button
                  key={s}
                  onClick={() => setRate(s)}
                  className={cx('h-9 flex-1 rounded-lg text-sm ring-1', rate === s ? 'bg-accent-600 text-white ring-accent-600' : 'ring-zinc-200 dark:ring-zinc-700')}
                >
                  {s}×
                </button>
              ))}
            </div>
          </div>
          <Player id={item.id} rate={r} onPlayed={() => setPlayed((p) => p + 1)} />
          <Button full disabled={played === 0} onClick={next}>
            {played === 0 ? 'Escucha al menos una vez' : 'Ir a las preguntas'}
          </Button>
        </Card>
      )}

      {step === 1 && (
        <Card>
          <ExerciseRunner
            exercises={item.questions}
            sessionId={sessionId}
            skillFor={() => 'listening'}
            cardOnFail={false}
            onFinish={(s) => {
              score.current.ok += Math.round(s * item.questions.length)
              score.current.total += item.questions.length
              next()
            }}
          />
        </Card>
      )}

      {step === 2 && (
        <Card className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Escucha cada frase por separado y marca las que no entendiste. Todavía sin texto.
          </p>
          {item.lines.map((l, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                className="h-9 rounded-full px-3 text-sm ring-1 ring-zinc-200 dark:ring-zinc-700"
                onClick={() => speak(l.text, { accent: item.speakers[l.speaker], rate: r })}
              >
                ▶ {i + 1}
              </button>
              <span className="flex-1 text-sm text-zinc-500">{l.speaker}</span>
              <button
                onClick={() => setNotUnderstood(notUnderstood.includes(i) ? notUnderstood.filter((x) => x !== i) : [...notUnderstood, i])}
                className={cx('h-9 rounded-lg px-3 text-sm ring-1', notUnderstood.includes(i) ? 'bg-rose-50 text-rose-700 ring-rose-300 dark:bg-rose-500/10' : 'ring-zinc-200 dark:ring-zinc-700')}
              >
                {notUnderstood.includes(i) ? 'No la entendí' : 'La entendí'}
              </button>
            </div>
          ))}
          <Button full onClick={next}>
            Ver la transcripción
          </Button>
        </Card>
      )}

      {step === 3 && (
        <Card className="space-y-2">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            👆 Toca una palabra para ver qué significa, o “ES” para traducir la frase completa. En rojo, las frases que marcaste.
          </p>
          {item.lines.map((l, i) => (
            <div
              key={i}
              className={cx('rounded-lg p-2.5', notUnderstood.includes(i) ? 'bg-rose-50 dark:bg-rose-500/10' : 'bg-zinc-50 dark:bg-zinc-800/50')}
            >
              <div className="flex items-start gap-2">
                <div className="flex-1">
                  <span className="text-xs font-semibold text-zinc-500">{l.speaker}</span>
                  <p className="text-[0.9375rem] leading-relaxed">
                    <TapWords text={l.text} idPrefix={`l${i}`} glossary={item.glossary} selected={wordSel?.key} onPick={setWordSel} />
                  </p>
                  {showEs.has(i) && <p className="mt-0.5 text-sm text-zinc-500">{l.es}</p>}
                </div>
                <div className="flex shrink-0 flex-col gap-1.5">
                  <button
                    aria-label="Traducir la frase"
                    className={cx('h-8 rounded-full px-2.5 text-xs font-semibold ring-1', showEs.has(i) ? 'text-zinc-400 ring-zinc-200 dark:ring-zinc-700' : 'text-accent-600 ring-accent-200 dark:ring-accent-500/40')}
                    onClick={() => {
                      const n = new Set(showEs)
                      if (n.has(i)) n.delete(i)
                      else n.add(i)
                      setShowEs(n)
                    }}
                  >
                    ES
                  </button>
                  <button aria-label="Escuchar la frase" className="h-8 rounded-full px-2.5 text-sm text-accent-600 ring-1 ring-accent-200 dark:ring-accent-500/40" onClick={() => speak(l.text, { accent: item.speakers[l.speaker], rate: r })}>
                    ▶
                  </button>
                </div>
              </div>
            </div>
          ))}
          <WordSheet sel={wordSel} sourceId={item.id} onClose={() => setWordSel(null)} />
          <Button full onClick={next}>
            Aprender el vocabulario
          </Button>
        </Card>
      )}

      {step === 4 && (
        <Card className="space-y-2">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">Añade a tus repasos las expresiones que no conocías.</p>
          {item.glossary.map((g) => {
            const key = `${item.id}:${g.en}`
            return (
              <div key={key} className="flex items-center gap-2 rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-800/50">
                <div className="flex-1">
                  <p className="font-medium">{g.en}</p>
                  <p className="text-sm text-zinc-500">{g.es}</p>
                </div>
                <Button
                  variant={added.has(key) ? 'ghost' : 'secondary'}
                  disabled={added.has(key)}
                  onClick={async () => {
                    await addPhraseCard(key, { en: g.en.replace(/…/g, '').trim(), es: g.es, example: item.lines[g.line].text })
                    setAdded(new Set(added).add(key))
                  }}
                >
                  {added.has(key) ? 'Añadida' : 'Añadir'}
                </Button>
              </div>
            )
          })}
          <Button full onClick={next}>
            Continuar
          </Button>
        </Card>
      )}

      {step === 5 && (
        <Card className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Escucha de nuevo, sin texto. Fíjate en las frases que antes no entendiste. Puedes subir la velocidad.
          </p>
          <div className="flex gap-2">
            {SPEEDS.map((s) => (
              <button
                key={s}
                onClick={() => setRate(s)}
                className={cx('h-9 flex-1 rounded-lg text-sm ring-1', rate === s ? 'bg-accent-600 text-white ring-accent-600' : 'ring-zinc-200 dark:ring-zinc-700')}
              >
                {s}×
              </button>
            ))}
          </div>
          <Player id={item.id} rate={r} />
          <Button full onClick={next}>
            Pasar al shadowing
          </Button>
        </Card>
      )}

      {step === 6 && (
        <Card>
          <p className="mb-3 text-xs text-zinc-500">
            Frase {shadowIdx + 1}/{item.shadow.length}
          </p>
          <Shadow
            key={shadowIdx}
            text={item.lines[item.shadow[shadowIdx]].text}
            es={item.lines[item.shadow[shadowIdx]].es}
            accent={item.speakers[item.lines[item.shadow[shadowIdx]].speaker]}
            onDone={(s) => {
              if (s !== null)
                void recordAttempt({ skill: 'pronunciation', itemId: `${item.id}:sh${shadowIdx}`, difficulty: diff, score: s, correct: s >= 0.8, sessionId, source: 'session' })
              if (shadowIdx + 1 < item.shadow.length) setShadowIdx(shadowIdx + 1)
              else next()
            }}
          />
        </Card>
      )}

      {step === 7 && gap && (
        <Card className="space-y-3">
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Dictado: escucha la frase y escribe lo que falta. {gapIdx + 1}/{item.gaps.length}
          </p>
          <Button variant="secondary" onClick={() => speak(item.lines[gap.line].text, { accent: item.speakers[item.lines[gap.line].speaker], rate: r })}>
            ▶ Escuchar la frase
          </Button>
          <p className="rounded-lg bg-zinc-50 p-3 text-[0.9375rem] dark:bg-zinc-800/50">
            {item.lines[gap.line].text.replace(gap.text, '_____')}
          </p>
          {gapRes === null ? (
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault()
                if (!gapText.trim()) return
                const ok = checkAnswer(gapText, [gap.text], true).correct
                setGapRes(ok)
                score.current.ok += ok ? 1 : 0
                score.current.total += 1
                void recordAttempt({
                  skill: 'listening', itemId: `${item.id}:gap${gapIdx}`, difficulty: diff + 4, score: ok ? 1 : 0, correct: ok,
                  sessionId, source: 'session', tag: 'listening_detail', given: gapText, expected: gap.text,
                })
              }}
            >
              <input
                autoFocus
                value={gapText}
                onChange={(e) => setGapText(e.target.value)}
                autoCapitalize="off"
                autoCorrect="off"
                className="min-w-0 flex-1 rounded-xl bg-white px-4 py-3 text-[1rem] ring-1 ring-zinc-200 outline-none focus:ring-2 focus:ring-accent-500 dark:bg-zinc-900 dark:ring-zinc-700"
              />
              <Button type="submit">OK</Button>
            </form>
          ) : (
            <>
              <Notice tone={gapRes ? 'accent' : 'rose'}>
                {gapRes ? '¡Correcto!' : 'Era:'} <strong>{gap.text}</strong>
              </Notice>
              <Button
                full
                onClick={async () => {
                  setGapRes(null)
                  setGapText('')
                  if (gapIdx + 1 < item.gaps.length) setGapIdx(gapIdx + 1)
                  else {
                    const final = score.current.total ? score.current.ok / score.current.total : 0
                    await recordContent(item.id, 'listening', final, notUnderstood)
                    onComplete({
                      score: final,
                      summary: `${item.title}: ${score.current.ok}/${score.current.total} correctas · ${notUnderstood.length} frases difíciles`,
                    })
                  }
                }}
              >
                {gapIdx + 1 < item.gaps.length ? 'Siguiente' : 'Terminar listening'}
              </Button>
            </>
          )}
        </Card>
      )}
    </div>
  )
}
