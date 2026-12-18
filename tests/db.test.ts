import 'fake-indexeddb/auto'
import { beforeEach, describe, expect, it } from 'vitest'
import { EmsDB, setDb, db } from '../src/db/db'
import { exportData, importData, validateBackup } from '../src/db/backup'
import { addVocabCard, dueCards, getSkills, recordAttempt, reviewCard, recordTopic } from '../src/db/repo'
import { createFreeSession, createSession, completeBlock, openSessionToday } from '../src/db/sessions'

let n = 0
beforeEach(async () => {
  setDb(new EmsDB(`test-${n++}`))
  await db.open()
})

describe('persistence', () => {
  it('library sessions never replace the daily session', async () => {
    const free = await createFreeSession('listening', 'l-cafe', 12)
    expect(free.free).toBe(true)
    expect(free.blocks).toHaveLength(1)
    expect(await openSessionToday()).toBeUndefined()
    const daily = await createSession(30)
    expect(daily.id).not.toBe(free.id)
    expect((await openSessionToday())?.id).toBe(daily.id)
  })

  it('records attempts, updates the skill estimate and logs errors + error cards', async () => {
    await recordAttempt({ skill: 'grammar', itemId: 'pa-p4', difficulty: 30, score: 0, correct: false, source: 'session', tag: 'did_plus_past', given: 'sent', expected: 'send', cardOnFail: true })
    const skills = await getSkills()
    expect(skills.grammar.n).toBe(1)
    expect(skills.grammar.rating).toBeLessThan(30)
    expect(await db.errors.count()).toBe(1)
    expect(await db.cards.get('ex:pa-p4')).toBeDefined()
    expect(await db.skillSnapshots.count()).toBe(1)
  })

  it('reviews a vocabulary card and reschedules it', async () => {
    await addVocabCard('v-look-for')
    expect((await dueCards()).map((c) => c.id)).toContain('v:v-look-for')
    await reviewCard('v:v-look-for', 2, true, 3000, 'looking for', 'looking for')
    await reviewCard('v:v-look-for', 2, true, 3000, 'looking for', 'looking for')
    const card = await db.cards.get('v:v-look-for')
    expect(card!.phase).toBe('review')
    expect(card!.due).toBeGreaterThan(Date.now())
    expect(await db.reviews.count()).toBe(2)
    expect((await getSkills()).vocabulary.n).toBe(2)
  })

  it('marks topics mastered only at 80%+', async () => {
    await recordTopic('g-present-simple', 0.75)
    expect((await db.topicProgress.get('g-present-simple'))!.mastered).toBe(false)
    await recordTopic('g-present-simple', 0.8)
    expect((await db.topicProgress.get('g-present-simple'))!.mastered).toBe(true)
  })

  it('creates, resumes and finishes a session', async () => {
    const s = await createSession(30)
    expect(s.blocks.length).toBeGreaterThan(1)
    expect((await openSessionToday())!.id).toBe(s.id)
    expect((await createSession(30)).id).toBe(s.id) // resumes instead of duplicating
    for (let i = 0; i < s.blocks.length; i++) await completeBlock(s.id, i, { status: 'done', score: 1 })
    expect((await db.sessions.get(s.id))!.endedAt).toBeDefined()
    expect(await openSessionToday()).toBeUndefined()
  })

  it('exports and re-imports all data (backup round trip)', async () => {
    await addVocabCard('v-order')
    await recordAttempt({ skill: 'listening', itemId: 'x', difficulty: 40, score: 1, correct: true, source: 'session' })
    const file = JSON.parse(JSON.stringify(await exportData()))
    await db.cards.clear()
    await db.skills.clear()
    await importData(file)
    expect(await db.cards.get('v:v-order')).toBeDefined()
    expect((await getSkills()).listening.n).toBe(1)
  })

  it('rejects files that are not backups', () => {
    expect(() => validateBackup({ foo: 1 })).toThrow()
    expect(() => validateBackup({ app: 'english-mastery-system', schemaVersion: 99, data: {} })).toThrow()
  })
})
