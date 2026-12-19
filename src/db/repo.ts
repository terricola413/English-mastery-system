import { EXERCISE_BY_ID } from '../content'
import { SKILLS, type Skill } from '../content/types'
import { VOCAB_BY_ID } from '../content/vocab'
import { INITIAL_RATING, LEVEL_DIFFICULTY, updateRating } from '../engine/rating'
import { newSrs, schedule, type Grade } from '../engine/srs'
import { dayKey } from '../engine/stats'
import { db, defaultProfile, type Card, type ContentProgress, type Profile, type SkillRow } from './db'

export async function getProfile(): Promise<Profile> {
  const p = await db.profile.get('me')
  if (p) return p
  const fresh = defaultProfile()
  await db.profile.put(fresh)
  return fresh
}

export async function updateProfile(patch: Partial<Profile>) {
  await getProfile()
  await db.profile.update('me', patch)
}

export async function getSkills(): Promise<Record<Skill, SkillRow>> {
  const rows = await db.skills.toArray()
  const out = {} as Record<Skill, SkillRow>
  for (const s of SKILLS) out[s] = rows.find((r) => r.skill === s) ?? { skill: s, rating: INITIAL_RATING, n: 0, updatedAt: 0 }
  return out
}

async function snapshotToday() {
  const rows = await db.skills.toArray()
  const ratings: Partial<Record<Skill, number>> = {}
  for (const r of rows) if (r.n > 0) ratings[r.skill] = Math.round(r.rating * 10) / 10
  await db.skillSnapshots.put({ day: dayKey(), ratings })
}

export interface AttemptInput {
  skill: Skill
  itemId: string
  difficulty: number
  /** 0–1. Partial credit allowed (e.g. speech match). */
  score: number
  correct: boolean
  ms?: number
  sessionId?: string
  source: 'diagnostic' | 'session' | 'review' | 'exam'
  tag?: string
  given?: string
  expected?: string
  /** If set and the answer was wrong, the exercise enters the review queue. */
  cardOnFail?: boolean
}

/** Record one graded answer: attempt log, skill estimate, error log and error card. */
export async function recordAttempt(a: AttemptInput) {
  const now = Date.now()
  await db.transaction('rw', [db.attempts, db.skills, db.errors, db.cards, db.skillSnapshots], async () => {
    await db.attempts.add({
      at: now, skill: a.skill, itemId: a.itemId, difficulty: a.difficulty, score: a.score,
      correct: a.correct, ms: a.ms, sessionId: a.sessionId, source: a.source,
    })
    const cur = (await db.skills.get(a.skill)) ?? { skill: a.skill, rating: INITIAL_RATING, n: 0, updatedAt: 0 }
    const rating = updateRating(cur.rating, cur.n, a.difficulty, a.score, a.source === 'diagnostic')
    await db.skills.put({ skill: a.skill, rating, n: cur.n + 1, updatedAt: now, selfAssessed: false })
    if (!a.correct && a.tag) {
      await db.errors.add({
        at: now, tag: a.tag, skill: a.skill, itemId: a.itemId,
        given: a.given ?? '', expected: a.expected ?? '', sessionId: a.sessionId,
      })
    }
    if (!a.correct && a.cardOnFail && EXERCISE_BY_ID.has(a.itemId)) {
      const id = `ex:${a.itemId}`
      const existing = await db.cards.get(id)
      if (!existing) await db.cards.put({ id, kind: 'exercise', ref: a.itemId, createdAt: now, ...newSrs(now) })
      else if (existing.due > now) await db.cards.update(id, { due: now })
    }
    await snapshotToday()
  })
}

/** Self-assessment only sets an estimate when there is no measured evidence yet. */
export async function setSelfAssessed(skill: Skill, rating: number) {
  const cur = await db.skills.get(skill)
  if (cur && cur.n > 0 && !cur.selfAssessed) return
  await db.skills.put({ skill, rating, n: 0, updatedAt: Date.now(), selfAssessed: true })
  await snapshotToday()
}

export async function addVocabCard(vocabId: string) {
  const id = `v:${vocabId}`
  if (await db.cards.get(id)) return false
  const now = Date.now()
  await db.cards.put({ id, kind: 'vocab', ref: vocabId, createdAt: now, ...newSrs(now) })
  return true
}

export async function addPhraseCard(key: string, payload: { en: string; es: string; example: string }) {
  const id = `p:${key}`
  if (await db.cards.get(id)) return false
  const now = Date.now()
  await db.cards.put({ id, kind: 'phrase', ref: key, payload, createdAt: now, ...newSrs(now) })
  return true
}

/** Skill and difficulty a card's review counts toward. */
export function cardSkill(card: Card): { skill: Skill; difficulty: number; tag?: string } {
  if (card.kind === 'exercise') {
    const e = EXERCISE_BY_ID.get(card.ref)
    const lvl = e?.ex.level ?? 'A2'
    const diff = LEVEL_DIFFICULTY[lvl]
    return { skill: e?.ex.kind === 'translate' || e?.ex.kind === 'order' ? 'writing' : 'grammar', difficulty: diff, tag: e?.ex.tag }
  }
  const v = card.kind === 'vocab' ? VOCAB_BY_ID.get(card.ref) : undefined
  const diff = v ? LEVEL_DIFFICULTY[v.level] : 40
  return { skill: 'vocabulary', difficulty: diff, tag: 'vocab_recall' }
}

export async function reviewCard(cardId: string, grade: Grade, correct: boolean, ms: number, given: string, expected: string, sessionId?: string) {
  const card = await db.cards.get(cardId)
  if (!card) return
  const now = Date.now()
  const next = schedule(card, grade, now)
  await db.cards.put({ ...card, ...next })
  await db.reviews.add({ at: now, cardId, grade, correct, ms, intervalBefore: card.interval, intervalAfter: next.interval })
  const { skill, difficulty, tag } = cardSkill(card)
  await recordAttempt({
    skill, itemId: card.ref, difficulty, score: correct ? 1 : 0, correct, ms, sessionId,
    source: 'review', tag: card.kind === 'exercise' ? tag : 'vocab_recall', given, expected,
  })
  return next
}

export async function dueCards(now = Date.now(), limit = 200): Promise<Card[]> {
  return db.cards.where('due').belowOrEqual(now).limit(limit).toArray()
}

export async function recordContent(id: string, kind: ContentProgress['kind'], score: number, notUnderstood?: number[]) {
  const cur = await db.contentProgress.get(id)
  await db.contentProgress.put({
    id, kind,
    times: (cur?.times ?? 0) + 1,
    bestScore: Math.max(cur?.bestScore ?? 0, score),
    lastScore: score,
    lastAt: Date.now(),
    notUnderstood: notUnderstood ?? cur?.notUnderstood,
  })
}

export async function recordTopic(topicId: string, score: number) {
  const cur = await db.topicProgress.get(topicId)
  const best = Math.max(cur?.bestScore ?? 0, score)
  await db.topicProgress.put({
    topicId,
    attempts: (cur?.attempts ?? 0) + 1,
    bestScore: best,
    lastScore: score,
    mastered: (cur?.mastered ?? false) || score >= 0.8,
    lastAt: Date.now(),
  })
}

export async function recentErrorCounts(days = 14): Promise<Map<string, number>> {
  const since = Date.now() - days * 86_400_000
  const rows = await db.errors.where('at').aboveOrEqual(since).toArray()
  const map = new Map<string, number>()
  for (const r of rows) map.set(r.tag, (map.get(r.tag) ?? 0) + 1)
  return map
}

export async function resetAll() {
  await db.transaction('rw', db.tables, async () => {
    for (const t of db.tables) await t.clear()
  })
}
