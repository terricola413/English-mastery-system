/** Simple, rule-based text metrics (no AI): length, variety of words, sentence length and linking words. */

export const CONNECTORS = [
  'because', 'so', 'but', 'and then', 'then', 'although', 'though', 'however', 'also', 'first', 'finally', 'after that',
  'when', 'while', 'if', 'unless', 'since', 'as a result', 'for example', 'for instance', 'in addition', 'moreover',
  'on the other hand', 'even though', 'whereas', 'therefore', 'besides', 'instead', 'actually', 'in my opinion', 'i think',
]

export interface TextStats {
  words: number
  unique: number
  sentences: number
  avgSentence: number
  connectors: string[]
}

export function textStats(text: string): TextStats {
  const words = (text.toLowerCase().match(/[a-z]+(?:'[a-z]+)?/g) ?? [])
  const sentences = text.split(/[.!?]+/).map((s) => s.trim()).filter((s) => /[a-z]/i.test(s)).length
  const flat = ` ${words.join(' ')} `
  const connectors = CONNECTORS.filter((c) => flat.includes(` ${c} `))
  // "and then" already implies "then"
  const clean = connectors.filter((c) => !(c === 'then' && connectors.includes('and then')) && !(c === 'though' && connectors.includes('even though')))
  return {
    words: words.length,
    unique: new Set(words).size,
    sentences,
    avgSentence: sentences ? Math.round((words.length / sentences) * 10) / 10 : words.length,
    connectors: clean,
  }
}

export interface WritingTrend {
  firstAvgWords: number
  lastAvgWords: number
  firstAvgConnectors: number
  lastAvgConnectors: number
  /** Number of texts in each group. */
  group: number
}

/** Compares your first texts with your latest ones (oldest → newest order expected). Needs at least 4 texts. */
export function writingTrend(texts: string[]): WritingTrend | null {
  if (texts.length < 4) return null
  const group = Math.min(3, Math.floor(texts.length / 2))
  const avg = (xs: number[]) => Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10
  const st = texts.map(textStats)
  const first = st.slice(0, group)
  const last = st.slice(-group)
  return {
    firstAvgWords: avg(first.map((s) => s.words)),
    lastAvgWords: avg(last.map((s) => s.words)),
    firstAvgConnectors: avg(first.map((s) => s.connectors.length)),
    lastAvgConnectors: avg(last.map((s) => s.connectors.length)),
    group,
  }
}
