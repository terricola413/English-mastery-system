import { describe, expect, it } from 'vitest'
import { checkAnswer, normalize, speechMatch } from '../src/engine/answer'
import { planSession } from '../src/engine/planner'
import { expectedScore, ratingToLevel, updateRating } from '../src/engine/rating'
import { DAY, newSrs, schedule, gradeFromRecall, cardStatus } from '../src/engine/srs'
import { secondsByDay, streak, addDays } from '../src/engine/stats'
import { SKILLS, type Skill } from '../src/content/types'

describe('answer checking', () => {
  it('normalizes contractions, accents, numbers and punctuation', () => {
    expect(normalize("I'm  from Medellín!")).toBe('i am from medellin')
    expect(normalize("She doesn't")).toBe('she does not')
    expect(normalize('I get up at 6')).toBe('i get up at six')
    expect(normalize('I won’t')).toBe('i will not')
  })
  it('accepts equivalent forms', () => {
    expect(checkAnswer("She doesn't live in Medellín.", ['she does not live in medellin']).correct).toBe(true)
    expect(checkAnswer('Where do you work?', ['where do you work']).correct).toBe(true)
  })
  it('does not accept grammar slips as typos unless lenient', () => {
    expect(checkAnswer('watchs', ['watches']).correct).toBe(false)
    expect(checkAnswer('lookin for', ['looking for'], true)).toMatchObject({ correct: true, typo: true })
  })
  it('scores speech word by word', () => {
    const m = speechMatch('I usually get up at six and take a bus', 'I usually get up at six and take the bus to work.')
    expect(m.score).toBeGreaterThan(0.6)
    expect(m.score).toBeLessThan(1)
    expect(speechMatch('', 'hello').score).toBe(0)
  })
})

describe('rating', () => {
  it('maps ratings to CEFR bands', () => {
    expect(ratingToLevel(30)).toBe('A2')
    expect(ratingToLevel(50)).toBe('B1')
    expect(ratingToLevel(75)).toBe('B2')
  })
  it('moves more for surprising results', () => {
    const upHard = updateRating(30, 0, 52, 1) - 30
    const upEasy = updateRating(30, 0, 15, 1) - 30
    expect(upHard).toBeGreaterThan(upEasy)
    expect(updateRating(30, 0, 15, 0)).toBeLessThan(30)
    expect(expectedScore(30, 30)).toBeCloseTo(0.5)
  })
  it('does not inflate from many easy correct answers', () => {
    let r = 30
    for (let i = 0; i < 200; i++) r = updateRating(r, i, 15, 1)
    // answering only A1 items correctly never reaches B1
    expect(r).toBeLessThan(46)
  })
})

describe('spaced repetition', () => {
  const t0 = new Date('2026-01-10T10:00:00').getTime()
  it('graduates through learning steps and grows intervals', () => {
    let s = newSrs(t0)
    s = schedule(s, 2, t0)
    expect(s.phase).toBe('learning')
    s = schedule(s, 2, t0 + 60_000)
    expect(s.phase).toBe('review')
    expect(s.interval).toBe(1)
    let prev = s.interval
    for (let i = 0; i < 4; i++) {
      s = schedule(s, 2, s.due)
      expect(s.interval).toBeGreaterThan(prev)
      prev = s.interval
    }
  })
  it('lapses send the card back to relearning with lower ease', () => {
    let s = { ...newSrs(t0), phase: 'review' as const, interval: 20, ease: 2.5 }
    s = schedule(s, 0, t0)
    expect(s.phase).toBe('relearning')
    expect(s.lapses).toBe(1)
    expect(s.ease).toBeLessThan(2.5)
    expect(s.due - t0).toBeLessThan(DAY)
  })
  it('derives grades from active recall', () => {
    expect(gradeFromRecall(false, 1000)).toBe(0)
    expect(gradeFromRecall(true, 30_000)).toBe(1)
    expect(gradeFromRecall(true, 3000)).toBe(2)
    expect(gradeFromRecall(true, 3000, { claimedEasy: true })).toBe(3)
  })
  it('reports due status', () => {
    const s = { ...newSrs(t0), phase: 'review' as const, interval: 3, due: t0 - 1 }
    expect(cardStatus(s, t0)).toBe('due')
  })
})

describe('stats', () => {
  it('counts streak with 5+ minutes per day', () => {
    const now = new Date('2026-03-10T20:00:00').getTime()
    const sessions = [0, -1, -2, -4].map((d) => ({ startedAt: addDays(now, d), activeSeconds: 600 }))
    expect(streak(secondsByDay(sessions), now)).toBe(3)
    // today not studied yet: streak still counts yesterday backwards
    expect(streak(secondsByDay(sessions.slice(1)), now)).toBe(2)
  })
})

describe('session planner', () => {
  const ratings = (over: Partial<Record<Skill, number>> = {}) =>
    Object.fromEntries(SKILLS.map((s) => [s, { rating: over[s] ?? 30, n: 20 }])) as Record<Skill, { rating: number; n: number }>
  const base = { topics: new Map(), content: new Map(), recentErrors: new Map(), now: Date.now() }

  it('fills about the requested minutes and includes review when cards are due', () => {
    const plan = planSession({ ...base, minutes: 60, ratings: ratings(), dueCount: 30 })
    const total = plan.reduce((a, b) => a + b.minutes, 0)
    expect(total).toBeGreaterThanOrEqual(55)
    expect(total).toBeLessThanOrEqual(66)
    expect(plan[0].type).toBe('review')
    expect(plan.map((b) => b.type)).toContain('listening')
  })
  it('gives listening more time when it is weaker than reading', () => {
    const weak = planSession({ ...base, minutes: 60, ratings: ratings({ listening: 20, reading: 45, vocabulary: 45 }), dueCount: 0 })
    const even = planSession({ ...base, minutes: 60, ratings: ratings(), dueCount: 0 })
    const L = (p: typeof weak) => p.find((b) => b.type === 'listening')!.minutes
    expect(L(weak)).toBeGreaterThan(L(even))
  })
  it('prioritises the grammar topic behind frequent errors', () => {
    const plan = planSession({ ...base, minutes: 60, ratings: ratings(), dueCount: 0, recentErrors: new Map([['did_plus_past', 4]]) })
    expect(plan.find((b) => b.type === 'lesson')!.contentId).toBe('g-past-simple')
  })
  it('chooses writing when writing is weaker than reading', () => {
    const plan = planSession({ ...base, minutes: 60, ratings: ratings({ writing: 20, reading: 40 }), dueCount: 0 })
    expect(plan.map((b) => b.type)).toContain('writing')
  })
  it('keeps short sessions short', () => {
    const plan = planSession({ ...base, minutes: 20, ratings: ratings(), dueCount: 10 })
    expect(plan.reduce((a, b) => a + b.minutes, 0)).toBeLessThanOrEqual(28)
  })
})

describe('voice selection', async () => {
  const { pickVoice, usableVoices, setPreferredVoices } = await import('../src/speech/tts')
  const v = (name: string, lang: string, localService = true) => ({ name, lang, localService, default: false, voiceURI: name }) as SpeechSynthesisVoice
  const voices = [v('Albert', 'en-US'), v('Fred', 'en-US'), v('Samantha', 'en-US'), v('Ava (Premium)', 'en-US'), v('Daniel', 'en-GB'), v('Zarvox', 'en-US')]
  it('never picks novelty voices and prefers premium ones', () => {
    expect(usableVoices(voices).map((x) => x.name)).not.toContain('Albert')
    expect(pickVoice(voices, 'en-US')!.name).toBe('Ava (Premium)')
    expect(pickVoice(voices, 'en-GB')!.name).toBe('Daniel')
  })
  it('respects the learner choice', () => {
    setPreferredVoices({ 'en-US': 'Samantha' })
    expect(pickVoice(voices, 'en-US')!.name).toBe('Samantha')
    setPreferredVoices({})
  })
})

describe('new words', async () => {
  const { pickNewWords } = await import('../src/engine/newWords')
  const { VOCAB } = await import('../src/content/vocab')
  it('introduces unknown words near the learner level from different topics', () => {
    const known = new Set(VOCAB.slice(0, 10).map((v) => v.id))
    const picked = pickNewWords(VOCAB, known, 30, 4)
    expect(picked).toHaveLength(4)
    for (const p of picked) {
      expect(known.has(p.id)).toBe(false)
      expect(['A1', 'A2', 'A2+']).toContain(p.level)
    }
    expect(new Set(picked.map((p) => p.topic)).size).toBe(4)
  })
})

import { examEligibility, scoreExam } from '../src/engine/exam'

describe('phase exams', () => {
  const skillsAt = (rating: number, n: number) =>
    Object.fromEntries(SKILLS.map((s) => [s, { rating, n }])) as Record<Skill, { rating: number; n: number }>
  it('locks the exam until every gate skill has level and evidence', () => {
    expect(examEligibility(1, skillsAt(35, 10), []).status).toBe('locked')
    expect(examEligibility(1, skillsAt(25, 50), []).status).toBe('locked')
    expect(examEligibility(1, skillsAt(35, 50), [])).toEqual({ status: 'ready', toPhase: 2 })
    expect(examEligibility(6, skillsAt(99, 999), []).status).toBe('final')
  })
  it('applies a 24 h cooldown after failing', () => {
    const now = 1_000_000_000_000
    const failed = [{ toPhase: 2, at: now - 3_600_000, overall: 0.5, sections: { listening: 0.5, reading: 0.5, language: 0.5, speaking: 0.5 }, writingWords: 50, passed: false }]
    expect(examEligibility(1, skillsAt(35, 50), failed, now).status).toBe('cooldown')
    expect(examEligibility(1, skillsAt(35, 50), failed, now + 24 * 3_600_000).status).toBe('ready')
  })
  it('needs 70 % overall, 60 % per section and the writing task', () => {
    const w = { listening: 6, reading: 4, language: 10, speaking: 3 }
    expect(scoreExam({ listening: 0.83, reading: 0.75, language: 0.8, speaking: 0.67 }, w, true).passed).toBe(true)
    expect(scoreExam({ listening: 0.83, reading: 0.75, language: 0.8, speaking: 0.67 }, w, false).passed).toBe(false)
    const weak = scoreExam({ listening: 0.5, reading: 1, language: 0.9, speaking: 1 }, w, true)
    expect(weak.passed).toBe(false)
    expect(weak.weak).toEqual(['listening'])
    expect(scoreExam({ listening: 0.67, reading: 0.75, language: 0.6, speaking: 0.67 }, w, true).passed).toBe(false)
  })
})

import { buildTrials, judgeWord } from '../src/engine/pronunciation'
import { SOUNDS } from '../src/content/pronunciation'

describe('pronunciation drills', () => {
  it('accepts the target word and rejects its minimal pair', () => {
    expect(judgeWord(['I said sheep'], 'sheep', 'ship').ok).toBe(true)
    expect(judgeWord(['ship'], 'sheep', 'ship').ok).toBe(false)
    expect(judgeWord(['chip', 'sheep'], 'sheep', 'ship').ok).toBe(true)
    expect(judgeWord(['Worked!'], 'worked').ok).toBe(true)
  })
  it('builds one valid trial per pair or classification item', () => {
    for (const s of SOUNDS) {
      const t = buildTrials(s, 0.42)
      expect(t.length, s.id).toBe(s.classify ? s.classify.items.length : s.pairs!.length)
      for (const x of t) {
        expect(x.answer).toBeLessThan(x.options.length)
        if (!s.classify) expect(x.options[x.answer]).toBe(x.play)
      }
    }
  })
  it('every sound set has a drill, words to say and sentences', () => {
    expect(SOUNDS.length).toBeGreaterThanOrEqual(8)
    for (const s of SOUNDS) {
      expect(!!(s.pairs?.length || s.classify?.items.length), s.id).toBe(true)
      expect(s.say.length).toBeGreaterThanOrEqual(4)
      expect(s.sentences.length).toBeGreaterThanOrEqual(2)
      for (const w of s.say) if (w.not) expect(w.not).not.toBe(w.word)
    }
  })
})

import { checkDictation, dictationLines } from '../src/engine/dictation'
import { LISTENING } from '../src/content/listening'

describe('dictation', () => {
  it('accepts a perfect copy, ignoring case, punctuation and contractions', () => {
    const r = checkDictation("I'm going to the station, OK?", 'i am going to the station ok')
    expect(r.score).toBe(1)
    expect(r.words.every((w) => w.status === 'ok')).toBe(true)
  })
  it('marks missing words and small spelling slips', () => {
    const r = checkDictation('We usually have breakfast at seven', 'we have brekfast at 7')
    expect(r.words.map((w) => w.status)).toEqual(['ok', 'missing', 'ok', 'typo', 'ok', 'ok'])
    expect(r.score).toBeCloseTo(5 / 6)
  })
  it('reports extra words and scores an empty answer as 0', () => {
    expect(checkDictation('Close the door', 'close the big door').extra).toEqual(['big'])
    expect(checkDictation('Close the door', '').score).toBe(0)
  })
  it('picks dictation lines for every listening item', () => {
    for (const it of LISTENING) {
      const lines = dictationLines(it)
      expect(lines.length).toBeGreaterThanOrEqual(3)
      expect(new Set(lines).size).toBe(lines.length)
    }
  })
})

import { groupMistakes, practiceFor, trendOf } from '../src/engine/mistakes'
import { EXERCISE_BY_ID } from '../src/content'

describe('mistake notebook', () => {
  const now = Date.UTC(2026, 11, 19)
  const D = 86_400_000
  const row = (tag: string, daysAgo: number, itemId = 'x' + daysAgo) => ({ at: now - daysAgo * D, tag, skill: 'grammar' as const, itemId, given: 'a', expected: 'b' })
  it('groups by tag, sorts by recent errors and keeps unique examples', () => {
    const g = groupMistakes([row('did_plus_past', 1, 'i1'), row('did_plus_past', 2, 'i1'), row('did_plus_past', 20), row('for_since', 3), row('for_since', 4), row('for_since', 5)], now)
    expect(g.map((x) => x.tag)).toEqual(['for_since', 'did_plus_past'])
    const d = g[1]
    expect([d.total, d.recent, d.before, d.examples.length]).toEqual([3, 2, 1, 2])
    expect(trendOf(d)).toBe('worse')
    expect(trendOf(g[0])).toBe('new')
  })
  it('builds practice with failed items first and only the requested tag', () => {
    const bank = [...EXERCISE_BY_ID.values()].map((v) => v.ex)
    const tagged = bank.filter((e) => e.tag === 'question_order')
    const failed = new Set([tagged[3].id])
    const set = practiceFor('question_order', bank, failed, 0.3)
    expect(set.length).toBe(6)
    expect(set[0].id).toBe(tagged[3].id)
    expect(set.every((e) => e.tag === 'question_order')).toBe(true)
  })
})

import { bestStreak, nextMilestone, weekGoal, dayKey as dk, addDays as ad } from '../src/engine/stats'

describe('streak and weekly goal', () => {
  // Thursday 2026-12-17, local time
  const thu = new Date(2026, 11, 17, 12).getTime()
  const days = (offsets: number[], sec = 600) => new Map(offsets.map((o) => [dk(ad(thu, o)), sec]))
  it('finds the best streak across gaps', () => {
    expect(bestStreak(days([-10, -9, -8, -7, -3, -2, 0]))).toBe(4)
    expect(bestStreak(new Map([[dk(thu), 100]]))).toBe(0)
  })
  it('next milestone', () => {
    expect(nextMilestone(0)).toBe(3)
    expect(nextMilestone(7)).toBe(14)
  })
  it('weekly goal status', () => {
    // Mon..Wed done, Thursday not yet: 4 days left (Thu–Sun)
    const g = weekGoal(days([-3, -2, -1]), 5, 30, thu)
    expect([g.daysDone, g.daysLeft, g.minutesDone, g.minutesGoal, g.status]).toEqual([3, 4, 30, 150, 'on_track'])
    expect(weekGoal(days([-3]), 5, 30, thu).status).toBe('tight')
    expect(weekGoal(days([]), 5, 30, thu).status).toBe('out_of_reach')
    expect(weekGoal(days([-3, -2, -1, 0, 1], 1800), 5, 30, thu + 2 * 86_400_000).status).toBe('done')
  })
})

import { textStats, writingTrend } from '../src/engine/writingStats'

describe('writing stats', () => {
  it('counts words, sentences and connectors', () => {
    const s = textStats("I didn't go to work because I was sick. However, I studied English and then I slept!")
    expect(s.words).toBe(17)
    expect(s.sentences).toBe(2)
    expect(s.connectors.sort()).toEqual(['and then', 'because', 'however'])
    expect(s.unique).toBeLessThan(s.words)
  })
  it('compares first and latest texts', () => {
    expect(writingTrend(['a b', 'c'])).toBeNull()
    const t = writingTrend(['I go.', 'I eat.', 'I like it because it is good.', 'I went there but it was closed, so I left.'])!
    expect(t.group).toBe(2)
    expect(t.lastAvgWords).toBeGreaterThan(t.firstAvgWords)
    expect(t.lastAvgConnectors).toBe(1.5)
  })
})

import { candidates, lookupWord } from '../src/engine/lookup'
import { READING } from '../src/content/reading'

describe('tap-to-translate lookup', () => {
  it('finds base forms', () => {
    expect(candidates('stopped')).toContain('stop')
    expect(candidates('cities')).toContain('city')
    expect(lookupWord('went').lemma).toBe('go')
    expect(lookupWord('Making,').lemma).toBe('make')
  })
  it('detects phrases in the sentence', () => {
    expect(lookupWord('looking', 'I am looking forward to the trip.').phrase?.en).toBe('look forward to')
  })
  it('covers almost every word of every reading', () => {
    let n = 0
    let miss = 0
    for (const r of READING)
      for (const p of r.paragraphs)
        for (const w of p.match(/[A-Za-zÀ-ÿ]+(?:['’][A-Za-z]+)?/g) ?? []) {
          n++
          const l = lookupWord(w, p, r.glossary)
          if (!l.es && !l.phrase && !/^[A-ZÀ-Ý]/.test(w)) miss++
        }
    expect(miss / n).toBeLessThan(0.01)
  })
})

import { PHRASE_PACKS } from '../src/content/phrasebook'

describe('phrase packs', () => {
  it('have unique ids and phrases, and accept their own sentence', () => {
    expect(new Set(PHRASE_PACKS.map((p) => p.id)).size).toBe(PHRASE_PACKS.length)
    for (const p of PHRASE_PACKS) {
      expect(p.phrases.length).toBeGreaterThanOrEqual(10)
      expect(new Set(p.phrases.map((x) => x.en)).size).toBe(p.phrases.length)
      for (const x of p.phrases) {
        const answers = [x.en.replace(/[.!?]$/, ''), ...(x.alt ?? [])]
        expect(checkAnswer(x.en, answers, true).correct).toBe(true)
        expect(checkAnswer(x.en.toLowerCase().replace(/[^a-z' ]/g, ''), answers, true).correct).toBe(true)
      }
    }
  })
})

import { LISTENING as LISTENING_ALL } from '../src/content/listening'

describe('tap-to-translate in listening transcripts', () => {
  it('covers almost every word of every transcript', () => {
    let n = 0
    let miss = 0
    for (const it of LISTENING_ALL)
      for (const l of it.lines)
        for (const w of l.text.match(/[A-Za-zÀ-ÿ]+(?:['’][A-Za-z]+)?/g) ?? []) {
          n++
          const r = lookupWord(w, l.text, it.glossary)
          if (!r.es && !r.phrase && !/^[A-ZÀ-Ý]/.test(w)) miss++
        }
    expect(miss / n).toBeLessThan(0.01)
  })
})

import { expressExercises, phraseOfDay, phraseCardKey } from '../src/engine/express'

describe('express session', () => {
  it('phrase of the day is stable and skips phrases already in the deck', () => {
    const a = phraseOfDay('2026-12-19', new Set())
    expect(phraseOfDay('2026-12-19', new Set())).toEqual(a)
    const b = phraseOfDay('2026-12-19', new Set([phraseCardKey(a.packId, a.phrase)]))
    expect(b.phrase.en).not.toBe(a.phrase.en)
  })
  it('uses the most frequent recent error type when it has exercises', () => {
    const bank = [...EXERCISE_BY_ID.values()].map((v) => v.ex)
    const now = Date.now()
    const errs = [1, 2, 3].map((k) => ({ at: now - k * 1000, tag: 'question_order', skill: 'grammar' as const, itemId: 'z' + k, given: '', expected: '' }))
    const r = expressExercises(errs, bank, [], 0.4)
    expect(r.tag).toBe('question_order')
    expect(r.exercises).toHaveLength(2)
    expect(expressExercises([], bank, [], 0.4).exercises).toHaveLength(2)
  })
})

import { IRREGULARS } from '../src/content/irregulars'
import { checkVerb } from '../src/pages/Verbs'

describe('irregular verbs', () => {
  it('has unique verbs in all four groups', () => {
    expect(IRREGULARS.length).toBeGreaterThanOrEqual(80)
    expect(new Set(IRREGULARS.map((v) => v.base)).size).toBe(IRREGULARS.length)
    expect(new Set(IRREGULARS.map((v) => v.group))).toEqual(new Set(['AAA', 'ABB', 'ABA', 'ABC']))
    const go = IRREGULARS.find((v) => v.base === 'go')!
    expect(go.group).toBe('ABC')
    expect(IRREGULARS.find((v) => v.base === 'buy')!.group).toBe('ABB')
  })
  it('checks answers with alternatives and case', () => {
    const learn = IRREGULARS.find((v) => v.base === 'learn')!
    expect(checkVerb(learn, 'Learnt', 'learned')).toEqual({ past: true, pp: true })
    const go = IRREGULARS.find((v) => v.base === 'go')!
    expect(checkVerb(go, 'goed', 'went')).toEqual({ past: false, pp: false })
  })
})
