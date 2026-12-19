import { describe, expect, it } from 'vitest'
import { DIAGNOSTIC_BANK, DIAGNOSTIC_WRITING } from '../src/content/diagnostic'
import { GRAMMAR } from '../src/content/grammar'
import { LISTENING } from '../src/content/listening'
import { READING } from '../src/content/reading'
import { VOCAB, VOCAB_BY_ID } from '../src/content/vocab'
import { ERROR_TAGS } from '../src/content/errorTags'
import type { Exercise } from '../src/content/types'
import { checkAnswer } from '../src/engine/answer'
import { EXAMS } from '../src/content/exams'
import { PHASES } from '../src/content/phases'

const allExercises: Exercise[] = [
  ...GRAMMAR.flatMap((t) => [...t.comprehension, ...t.practice, ...t.check]),
  ...LISTENING.flatMap((l) => l.questions),
  ...READING.flatMap((r) => r.questions),
  ...DIAGNOSTIC_BANK.map((d) => d.q),
  ...DIAGNOSTIC_WRITING,
  ...EXAMS.flatMap((e) => [...e.listening.flatMap((l) => l.questions), ...e.reading.questions, ...e.language]),
]

describe('content integrity', () => {
  it('exercise ids are unique', () => {
    const ids = allExercises.map((e) => e.id)
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('every exercise is answerable', () => {
    for (const e of allExercises) {
      if (e.kind === 'mc') expect(e.answer, e.id).toBeLessThan(e.options.length)
      if (e.kind === 'gap') expect(e.sentence, e.id).toContain('___')
      if (e.kind === 'gap' || e.kind === 'translate' || e.kind === 'transform') {
        expect(e.answers.length, e.id).toBeGreaterThan(0)
        expect(checkAnswer(e.answers[0], e.answers).correct, e.id).toBe(true)
      }
      if (e.kind === 'order') expect(checkAnswer(e.words.join(' '), [e.words.join(' ')]).correct).toBe(true)
      if (e.tag) expect(ERROR_TAGS[e.tag], `${e.id} tag ${e.tag}`).toBeDefined()
    }
  })
  it('vocab recall gaps appear in their example', () => {
    for (const v of VOCAB) expect(v.affirmative.toLowerCase(), v.id).toContain(v.gap.toLowerCase())
    expect(new Set(VOCAB.map((v) => v.id)).size).toBe(VOCAB.length)
  })
  it('grammar topics reference existing vocabulary', () => {
    for (const t of GRAMMAR) for (const id of t.vocabIds) expect(VOCAB_BY_ID.has(id), `${t.id} → ${id}`).toBe(true)
  })
  it('grammar curriculum is complete and error tags point to real topics', () => {
    expect(GRAMMAR.length).toBe(15)
    expect(new Set(GRAMMAR.map((t) => t.id)).size).toBe(GRAMMAR.length)
    const ids = new Set(GRAMMAR.map((t) => t.id))
    for (const [tag, v] of Object.entries(ERROR_TAGS)) if (v.topic) expect(ids.has(v.topic), tag).toBe(true)
    for (const t of GRAMMAR) {
      expect(t.practice.length, t.id).toBeGreaterThanOrEqual(5)
      expect(t.check.length, t.id).toBeGreaterThanOrEqual(4)
      expect(t.sayIt.length, t.id).toBeGreaterThanOrEqual(3)
    }
  })
  it('there is one complete exam for every phase change', () => {
    expect(EXAMS.map((e) => e.toPhase)).toEqual(PHASES.slice(1).map((p) => p.n))
    for (const e of EXAMS) {
      expect(e.listening.length, e.title).toBeGreaterThanOrEqual(2)
      for (const l of e.listening) for (const line of l.lines) expect(l.speakers[line.speaker], `${e.title} ${line.speaker}`).toBeDefined()
      expect(e.reading.questions.length).toBeGreaterThanOrEqual(4)
      expect(e.language.length).toBeGreaterThanOrEqual(10)
      expect(e.speaking.length).toBeGreaterThanOrEqual(3)
      for (const s of e.speaking) expect(checkAnswer(s.answers[0], s.answers).correct).toBe(true)
    }
  })
  it('listening gaps, glossary and shadow lines point to real text', () => {
    for (const l of LISTENING) {
      for (const g of l.gaps) expect(l.lines[g.line]?.text, `${l.id} gap`).toContain(g.text)
      for (const g of l.glossary) expect(l.lines[g.line], `${l.id} glossary`).toBeDefined()
      for (const s of l.shadow) expect(l.lines[s], `${l.id} shadow`).toBeDefined()
      for (const line of l.lines) expect(l.speakers[line.speaker], `${l.id} speaker ${line.speaker}`).toBeDefined()
    }
  })
  it('diagnostic bank has items at several levels for each skill', () => {
    for (const s of ['vocabulary', 'grammar', 'listening', 'reading'] as const) {
      const levels = new Set(DIAGNOSTIC_BANK.filter((d) => d.skill === s).map((d) => d.level))
      expect(levels.size, s).toBeGreaterThanOrEqual(4)
    }
  })
})
