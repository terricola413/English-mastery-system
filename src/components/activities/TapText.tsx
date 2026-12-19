import { useState } from 'react'
import { addPhraseCard, addVocabCard } from '../../db/repo'
import { lookupWord, type Lookup } from '../../engine/lookup'
import { speak } from '../../speech/tts'
import { Button, cx } from '../ui'

const WORD = /[A-Za-zÀ-ÿ]+(?:['’][A-Za-z]+)?/g

function sentencesOf(p: string): string[] {
  return p.split(/(?<=[.!?])\s+/)
}

export interface TapSelection {
  key: string
  look: Lookup
  sentence: string
}

/** One sentence (or line) whose words can be tapped. */
export function TapWords({
  text,
  idPrefix,
  glossary = [],
  selected,
  onPick,
}: {
  text: string
  idPrefix: string
  glossary?: { en: string; es: string }[]
  selected?: string
  onPick: (s: TapSelection) => void
}) {
  const parts: (string | { w: string; key: string })[] = []
  let last = 0
  for (const m of text.matchAll(WORD)) {
    if (m.index! > last) parts.push(text.slice(last, m.index))
    parts.push({ w: m[0], key: `${idPrefix}-${m.index}` })
    last = m.index! + m[0].length
  }
  if (last < text.length) parts.push(text.slice(last))
  return (
    <>
      {parts.map((x, k) =>
        typeof x === 'string' ? (
          <span key={k}>{x}</span>
        ) : (
          <span
            key={k}
            role="button"
            tabIndex={0}
            onClick={(e) => {
              e.stopPropagation()
              onPick({ key: x.key, look: lookupWord(x.w, text, glossary), sentence: text })
            }}
            className={cx('cursor-pointer rounded px-px', selected === x.key ? 'bg-accent-200 dark:bg-accent-500/40' : 'active:bg-zinc-200 dark:active:bg-zinc-700')}
          >
            {x.w}
          </span>
        ),
      )}
    </>
  )
}

/** Bottom sheet with the meaning of the tapped word. */
export function WordSheet({ sel, sourceId, onClose }: { sel: TapSelection | null; sourceId: string; onClose: () => void }) {
  const [added, setAdded] = useState<Set<string>>(new Set())
  if (!sel) return null
  const add = async (key: string, fn: () => Promise<boolean>) => {
    await fn()
    setAdded((s) => new Set(s).add(key))
  }
  return (
    <>
      <div className="h-56" aria-hidden />
        <div className="fixed inset-x-0 bottom-0 z-50 mx-auto max-w-xl px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          <div className="space-y-2 rounded-2xl bg-white p-4 shadow-2xl ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xl font-semibold">
                  {sel.look.word}
                  {sel.look.lemma && sel.look.lemma.toLowerCase() !== sel.look.word.toLowerCase() && (
                    <span className="ml-2 text-sm font-normal text-zinc-500">de “{sel.look.lemma}”</span>
                  )}
                </p>
                <p className="mt-0.5 text-[0.9375rem]">
                  {sel.look.es ?? (/^[A-ZÀ-Ý]/.test(sel.look.word) ? 'Nombre propio (persona, lugar o marca).' : 'Sin traducción en el diccionario de la app.')}
                </p>
              </div>
              <button aria-label="Cerrar" className="h-8 w-8 shrink-0 rounded-full text-zinc-500 ring-1 ring-zinc-200 dark:ring-zinc-700" onClick={onClose}>
                ✕
              </button>
            </div>
            {sel.look.phrase && (
              <p className="rounded-xl bg-accent-50 px-3 py-2 text-sm dark:bg-accent-500/10">
                Aquí forma parte de <strong>{sel.look.phrase.en}</strong>: {sel.look.phrase.es}
              </p>
            )}
            <p className="text-[0.6875rem] text-zinc-500">Significado general: el sentido exacto depende de la frase.</p>
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" className="min-h-10 px-3 py-1.5 text-sm" onClick={() => void speak(sel.look.word, { rate: 0.85 }).catch(() => {})}>
                🔊 Palabra
              </Button>
              <Button variant="secondary" className="min-h-10 px-3 py-1.5 text-sm" onClick={() => void speak(sel.sentence, { rate: 0.9 }).catch(() => {})}>
                🔊 Frase
              </Button>
              {sel.look.phrase ? (
                <Button
                  className="min-h-10 flex-1 px-3 py-1.5 text-sm"
                  disabled={added.has(`p:${sel.look.phrase.en}`)}
                  onClick={() => {
                    const ph = sel.look.phrase!
                    void add(`p:${ph.en}`, () => addPhraseCard(`${sourceId}:${ph.en}`, { en: ph.en, es: ph.es, example: sel.sentence }))
                  }}
                >
                  {added.has(`p:${sel.look.phrase.en}`) ? 'Añadida ✓' : `+ Repaso: ${sel.look.phrase.en}`}
                </Button>
              ) : (
                sel.look.es && (
                  <Button
                    className="min-h-10 flex-1 px-3 py-1.5 text-sm"
                    disabled={added.has(`w:${sel.look.lemma}`)}
                    onClick={() => {
                      const l = sel.look
                      void add(`w:${l.lemma}`, () =>
                        l.vocabId ? addVocabCard(l.vocabId) : addPhraseCard(`word:${l.lemma}`, { en: l.lemma ?? l.word, es: l.es!, example: sel.sentence }),
                      )
                    }}
                  >
                    {added.has(`w:${sel.look.lemma}`) ? 'Añadida ✓' : '+ Añadir a repasos'}
                  </Button>
                )
              )}
            </div>
          </div>
        </div>
    </>
  )
}

/** Paragraphs where every word can be tapped to see its meaning, hear it and add it to the review deck. */
export function TapText({ paragraphs, glossary = [], sourceId }: { paragraphs: string[]; glossary?: { en: string; es: string }[]; sourceId: string }) {
  const [sel, setSel] = useState<TapSelection | null>(null)
  return (
    <>
      <div className="space-y-3 text-[1rem] leading-relaxed">
        {paragraphs.map((p, pi) => (
          <p key={pi}>
            {sentencesOf(p).map((s, si) => (
              <span key={si}>
                <TapWords text={s} idPrefix={`${pi}-${si}`} glossary={glossary} selected={sel?.key} onPick={setSel} />{' '}
              </span>
            ))}
          </p>
        ))}
      </div>
      <WordSheet sel={sel} sourceId={sourceId} onClose={() => setSel(null)} />
    </>
  )
}
