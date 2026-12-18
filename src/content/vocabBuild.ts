import type { Cefr, VocabItem } from './types'

const TYPES = { w: 'word', p: 'phrasal', c: 'collocation', e: 'expression', k: 'connector' } as const

/**
 * Compact row: [en, es, type, level, meaning, context, structure, collocations ("a | b"), affirmative, interrogative, negative ("" = none), gap]
 */
export type Row = [string, string, keyof typeof TYPES, Cefr, string, string, string, string, string, string, string, string]

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/\(.*?\)/g, '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

export function build(topic: string, rows: Row[]): VocabItem[] {
  return rows.map(([en, es, t, level, meaning, context, structure, colls, affirmative, interrogative, negative, gap]) => ({
    id: `w-${slug(en)}`,
    en, es, type: TYPES[t], level, topic, meaning, context, structure,
    collocations: colls.split('|').map((c) => c.trim()).filter(Boolean),
    affirmative, interrogative, negative: negative || undefined, gap,
  }))
}
