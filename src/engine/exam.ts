import { EXAM_COOLDOWN_H, EXAM_PASS } from '../content/exams'
import { GATE_SKILLS, PHASES } from '../content/phases'
import type { Skill } from '../content/types'

export type ExamSection = 'listening' | 'reading' | 'language' | 'speaking'
export const EXAM_SECTIONS: ExamSection[] = ['listening', 'reading', 'language', 'speaking']
export const SECTION_LABEL: Record<ExamSection | 'writing', string> = {
  listening: 'Listening',
  reading: 'Reading',
  language: 'Gramática y vocabulario',
  speaking: 'Speaking',
  writing: 'Writing',
}

export interface ExamAttemptRow {
  toPhase: number
  at: number
  overall: number
  sections: Record<ExamSection, number>
  writingWords: number
  passed: boolean
}

type Ratings = Record<Skill, { rating: number; n: number }>

/** Per-skill check against the current phase's gate (level and amount of evidence). */
export function gateStatus(skills: Ratings, phase: number) {
  const p = PHASES[phase - 1]
  const perSkill = GATE_SKILLS.map((s) => ({
    skill: s,
    rating: skills[s].rating,
    n: skills[s].n,
    ok: skills[s].n >= p.minEvidence && skills[s].rating >= p.gate,
  }))
  return { ready: perSkill.every((x) => x.ok), perSkill, gate: p.gate, minEvidence: p.minEvidence }
}

export type Eligibility =
  | { status: 'final' }
  | { status: 'locked'; missing: Skill[] }
  | { status: 'cooldown'; until: number }
  | { status: 'ready'; toPhase: number }

export function examEligibility(phase: number, skills: Ratings, attempts: ExamAttemptRow[], now = Date.now()): Eligibility {
  if (phase >= PHASES.length) return { status: 'final' }
  const g = gateStatus(skills, phase)
  if (!g.ready) return { status: 'locked', missing: g.perSkill.filter((x) => !x.ok).map((x) => x.skill) }
  const last = attempts.filter((a) => a.toPhase === phase + 1).sort((a, b) => b.at - a.at)[0]
  if (last && !last.passed) {
    const until = last.at + EXAM_COOLDOWN_H * 3_600_000
    if (now < until) return { status: 'cooldown', until }
  }
  return { status: 'ready', toPhase: phase + 1 }
}

/** Pass = overall ≥ 70 %, every scored section ≥ 60 % and the writing task completed. */
export function scoreExam(sections: Record<ExamSection, number>, weights: Record<ExamSection, number>, writingDone: boolean) {
  const total = EXAM_SECTIONS.reduce((a, s) => a + weights[s], 0)
  const overall = EXAM_SECTIONS.reduce((a, s) => a + sections[s] * weights[s], 0) / total
  const weak = EXAM_SECTIONS.filter((s) => sections[s] < EXAM_PASS.section)
  const passed = overall >= EXAM_PASS.overall && weak.length === 0 && writingDone
  return { overall, weak, passed }
}
