import Dexie, { type Table } from 'dexie'
import type { Accent, Skill } from '../content/types'
import type { SrsState } from '../engine/srs'

export const SCHEMA_VERSION = 1

export interface Profile {
  id: 'me'
  createdAt: number
  onboardingDone: boolean
  diagnosticDone: boolean
  dailyMinutes: number
  weeklyDaysGoal: number
  theme: 'system' | 'light' | 'dark'
  /** Text size multiplier (1 = normal). Never below 1 so inputs stay ≥ 16 px and iOS doesn't zoom. */
  fontScale?: number
  /** Multiplier applied on top of each audio's own speed. */
  voiceRate: number
  phase: number
  lastBackupAt?: number
  /** Chosen voice name per accent. */
  voices?: Partial<Record<Accent, string>>
  /** Monday day key of the last weekly report the learner opened. */
  lastReportSeen?: string
  /** Phase exam history (Stage E). */
  examAttempts?: import('../engine/exam').ExamAttemptRow[]
}

export interface SkillRow {
  skill: Skill
  rating: number
  /** Number of graded answers that informed the estimate. */
  n: number
  updatedAt: number
  /** True when the only evidence is self-assessment. */
  selfAssessed?: boolean
}

export interface SkillSnapshot {
  day: string
  ratings: Partial<Record<Skill, number>>
}

export interface Attempt {
  id?: number
  at: number
  skill: Skill
  itemId: string
  difficulty: number
  score: number
  correct: boolean
  ms?: number
  sessionId?: string
  source: 'diagnostic' | 'session' | 'review' | 'exam'
}

export interface ErrorRow {
  id?: number
  at: number
  tag: string
  skill: Skill
  itemId: string
  given: string
  expected: string
  sessionId?: string
}

export interface Card extends SrsState {
  id: string
  kind: 'vocab' | 'phrase' | 'exercise'
  /** Vocab id or exercise id. For phrases, the payload carries the content. */
  ref: string
  payload?: { en: string; es: string; example: string }
  createdAt: number
}

export interface ReviewRow {
  id?: number
  at: number
  cardId: string
  grade: number
  correct: boolean
  ms: number
  intervalBefore: number
  intervalAfter: number
}

export type BlockType = 'review' | 'listening' | 'lesson' | 'speaking' | 'reading' | 'writing'

export interface PlannedBlock {
  type: BlockType
  minutes: number
  contentId?: string
  reason: string
  status: 'pending' | 'done' | 'skipped'
  score?: number
  summary?: string
}

export interface SessionRow {
  id: string
  startedAt: number
  endedAt?: number
  plannedMinutes: number
  blocks: PlannedBlock[]
  current: number
  activeSeconds: number
  /** Started from the library (free practice), not the daily plan. */
  free?: boolean
  /** For free practice outside the session runner. */
  kind?: 'review' | 'exam' | 'pronunciation' | 'dictation' | 'errors' | 'phrases' | 'express' | 'verbs'
}

export interface TopicProgress {
  topicId: string
  attempts: number
  bestScore: number
  lastScore: number
  mastered: boolean
  lastAt: number
}

export interface ContentProgress {
  id: string
  kind: 'listening' | 'reading' | 'pronunciation' | 'dictation' | 'errors' | 'phrases' | 'verbs'
  times: number
  bestScore: number
  lastScore: number
  lastAt: number
  notUnderstood?: number[]
}

export interface DiagnosticRow {
  id?: number
  at: number
  ratings: Partial<Record<Skill, number>>
  answered: number
  correct: number
}

export interface Writing {
  id?: number
  at: number
  prompt: string
  text: string
  context: string
  checklist?: boolean[]
}

export class EmsDB extends Dexie {
  profile!: Table<Profile, string>
  skills!: Table<SkillRow, Skill>
  skillSnapshots!: Table<SkillSnapshot, string>
  attempts!: Table<Attempt, number>
  errors!: Table<ErrorRow, number>
  cards!: Table<Card, string>
  reviews!: Table<ReviewRow, number>
  sessions!: Table<SessionRow, string>
  topicProgress!: Table<TopicProgress, string>
  contentProgress!: Table<ContentProgress, string>
  diagnostics!: Table<DiagnosticRow, number>
  writings!: Table<Writing, number>

  constructor(name = 'english-mastery-system') {
    super(name)
    this.version(1).stores({
      profile: 'id',
      skills: 'skill',
      skillSnapshots: 'day',
      attempts: '++id, at, skill, sessionId, itemId',
      errors: '++id, at, tag, skill',
      cards: 'id, due, kind, phase',
      reviews: '++id, at, cardId',
      sessions: 'id, startedAt',
      topicProgress: 'topicId',
      contentProgress: 'id, kind',
      diagnostics: '++id, at',
      writings: '++id, at',
    })
  }
}

export const TABLES = [
  'profile', 'skills', 'skillSnapshots', 'attempts', 'errors', 'cards', 'reviews',
  'sessions', 'topicProgress', 'contentProgress', 'diagnostics', 'writings',
] as const
export type TableName = (typeof TABLES)[number]

export let db = new EmsDB()

/** Used by tests to point at an isolated database. */
export function setDb(next: EmsDB) {
  db = next
}

export function defaultProfile(now = Date.now()): Profile {
  return {
    id: 'me',
    createdAt: now,
    onboardingDone: false,
    diagnosticDone: false,
    dailyMinutes: 60,
    weeklyDaysGoal: 5,
    theme: 'system',
    voiceRate: 1,
    phase: 1,
  }
}
