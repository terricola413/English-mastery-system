import { DICTIONARY, IRREGULAR } from '../content/dictionary'
import { VOCAB } from '../content/vocab'
import type { VocabItem } from '../content/types'

const lower = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'")

/** Possible base forms of an inflected English word (very small rule set, good enough for a learner dictionary). */
export function candidates(raw: string): string[] {
  const w = lower(raw).replace(/^[^a-zà-ÿ]+|[^a-zà-ÿ']+$/g, '').replace(/'$/, '')
  const out: string[] = [w]
  const add = (x: string) => x && !out.includes(x) && out.push(x)
  if (IRREGULAR[w]) add(IRREGULAR[w])
  const base = w.replace(/'(s|re|ll|ve|m|d)$/, '').replace(/n't$/, '')
  add(base)
  if (IRREGULAR[base]) add(IRREGULAR[base])
  const b = base
  if (b.endsWith('ies')) add(b.slice(0, -3) + 'y')
  if (b.endsWith('es')) add(b.slice(0, -2))
  if (b.endsWith('s') && !b.endsWith('ss')) add(b.slice(0, -1))
  if (b.endsWith('ied')) add(b.slice(0, -3) + 'y')
  if (b.endsWith('ed')) {
    add(b.slice(0, -2))
    add(b.slice(0, -1))
    if (/([bcdfgklmnprstvz])\1ed$/.test(b)) add(b.slice(0, -3))
  }
  if (b.endsWith('ing')) {
    add(b.slice(0, -3))
    add(b.slice(0, -3) + 'e')
    if (/([bcdfgklmnprstvz])\1ing$/.test(b)) add(b.slice(0, -4))
  }
  if (b.endsWith('ly')) add(b.slice(0, -2))
  if (b.endsWith('er')) add(b.slice(0, -2))
  if (b.endsWith('est')) add(b.slice(0, -3))
  return out
}

const SINGLE = new Map<string, VocabItem>()
const MULTI: VocabItem[] = []
for (const v of VOCAB) (v.en.includes(' ') ? MULTI.push(v) : SINGLE.set(lower(v.en), v))

export interface Lookup {
  word: string
  /** Base form found in the dictionary. */
  lemma?: string
  es?: string
  /** A phrase containing the word that appears in this sentence (from the text's glossary or the vocabulary list). */
  phrase?: { en: string; es: string }
  vocabId?: string
}

export function lookupWord(raw: string, sentence = '', glossary: { en: string; es: string }[] = []): Lookup {
  const word = raw.replace(/^[^A-Za-zÀ-ÿ]+|[^A-Za-zÀ-ÿ']+$/g, '')
  const cands = candidates(word)
  const sent = ` ${lower(sentence).replace(/[^a-zà-ÿ' -]+/g, ' ').replace(/\s+/g, ' ')} `
  const hasWord = (en: string) => lower(en).split(/[\s-]+/).some((p) => cands.includes(p))
  const phraseIn = (en: string) => {
    const parts = lower(en).replace(/[^a-z' -]+/g, ' ').split(/[\s]+/).filter(Boolean)
    if (!parts.length) return false
    const esc = (x: string) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    // Allow simple inflections: look → looks/looked/looking, make → making.
    const re = parts.map((p) => `${esc(p.endsWith('e') ? p.slice(0, -1) : p)}(?:${p.endsWith('e') ? 'e|es|ed|ing' : 's|es|ed|d|ing|' + p.slice(-1) + 'ed|' + p.slice(-1) + 'ing'})?`).join(' ')
    return new RegExp(` ${re} `).test(sent)
  }
  const g = glossary.find((x) => hasWord(x.en) && (x.en.includes(' ') ? phraseIn(x.en) : true))
  const m = MULTI.find((v) => hasWord(v.en) && phraseIn(v.en))
  const phrase = g && g.en.includes(' ') ? g : m ? { en: m.en, es: m.es } : undefined
  for (const c of cands) {
    const v = SINGLE.get(c)
    if (v) return { word, lemma: v.en, es: v.es, phrase, vocabId: v.id }
    const d = DICTIONARY.get(c)
    if (d) return { word, lemma: c, es: g && !g.en.includes(' ') && cands.includes(lower(g.en)) ? g.es : d, phrase }
  }
  if (g && !g.en.includes(' ')) return { word, lemma: g.en, es: g.es, phrase }
  return { word, phrase }
}
