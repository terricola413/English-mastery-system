import { READING_3 } from './reading3'
import { READING_4 } from './reading4'
import { READING_2 } from './reading2'
import type { ReadingItem } from './types'

const READING_1: ReadingItem[] = [
  {
    id: 'r-routine',
    title: "Andrés's busy week",
    level: 'A2',
    kind: 'Historia corta',
    paragraphs: [
      'Andrés is 24 and lives in Medellín with his cousin. He works at a call center from Monday to Friday, so he gets up at five thirty every morning. He takes the metro to work because it is faster than the bus.',
      'In the evenings, he studies English online for an hour. He usually feels tired, but he does it because he wants to get a better job. On Saturdays he plays soccer with his friends, and on Sundays he visits his grandmother and helps her with the shopping.',
      "This week is different. His manager is on vacation, so Andrés is training two new employees. He is working longer hours and he isn't studying as much as usual.",
    ],
    glossary: [
      { en: 'call center', es: 'centro de llamadas' },
      { en: 'faster than', es: 'más rápido que' },
      { en: 'is training', es: 'está capacitando' },
      { en: 'as much as usual', es: 'tanto como de costumbre' },
    ],
    questions: [
      { kind: 'mc', id: 'rq-ro-1', level: 'A2', prompt: 'Why does Andrés take the metro?', options: ['It is cheaper', 'It is faster', 'He has no car', 'His cousin drives it'], answer: 1, tag: 'reading_detail', explain: '"It is faster than the bus."' },
      { kind: 'mc', id: 'rq-ro-2', level: 'A2', prompt: 'Why does he study English?', options: ['For a trip', 'To get a better job', 'His manager says so', 'For fun'], answer: 1, tag: 'reading_detail', explain: '"He wants to get a better job."' },
      { kind: 'mc', id: 'rq-ro-3', level: 'A2+', prompt: 'What is different this week?', options: ['He is on vacation', 'He is training new employees', 'He is studying more', 'He is not working'], answer: 1, tag: 'reading_inference', explain: 'Present Continuous para algo temporal: "is training two new employees".' },
    ],
    summaryPrompt: 'Write 2–3 sentences about Andrés’s routine and what is different this week.',
  },
  {
    id: 'r-message',
    title: 'A message from Valentina',
    level: 'A2+',
    kind: 'Mensaje',
    paragraphs: [
      "Hi Camila! How are you? Sorry I didn't answer yesterday. I was at my sister's graduation and my phone died.",
      "Anyway, I've got some news: I got the job at the hotel! I'm going to start next Monday. I'm a bit nervous because I'll have to speak English with guests every day, but I think it's going to be a great experience.",
      "Are you free on Friday? I'd love to celebrate. We could have dinner at that Peruvian place near your house. Let me know! Val",
    ],
    glossary: [
      { en: 'my phone died', es: 'se me descargó el celular' },
      { en: 'anyway', es: 'bueno, en fin' },
      { en: 'guests', es: 'huéspedes' },
      { en: 'let me know', es: 'me cuentas / avísame' },
    ],
    questions: [
      { kind: 'mc', id: 'rq-me-1', level: 'A2+', prompt: "Why didn't Valentina answer yesterday?", options: ['She was working', 'Her phone had no battery', 'She was sick', 'She forgot'], answer: 1, tag: 'reading_detail', explain: '"My phone died" = se quedó sin batería.' },
      { kind: 'mc', id: 'rq-me-2', level: 'A2+', prompt: 'How does Valentina feel about the new job?', options: ['Only happy', 'Nervous but positive', 'Bored', 'Angry'], answer: 1, tag: 'reading_inference', explain: '"A bit nervous… a great experience."' },
      { kind: 'mc', id: 'rq-me-3', level: 'A2+', prompt: 'What does Valentina suggest?', options: ['Going to a graduation', 'Having dinner on Friday', 'Working together', 'Calling her tonight'], answer: 1, tag: 'reading_detail', explain: '"Are you free on Friday? … have dinner".' },
    ],
    summaryPrompt: 'Write a short reply to Valentina (3 sentences): congratulate her and answer her invitation.',
  },
  {
    id: 'r-forget',
    title: 'Why do we forget new words?',
    level: 'B1',
    kind: 'Artículo informativo',
    paragraphs: [
      'Have you ever learned a new word, felt sure you knew it, and then forgotten it a week later? This is completely normal. In the 1880s, the German researcher Hermann Ebbinghaus showed that we forget most new information within a few days unless we review it.',
      'The good news is that every time we successfully remember something, the memory becomes stronger and lasts longer. That is why spaced repetition works: instead of reviewing a word ten times in one day, you review it after one day, then after a few days, then after a couple of weeks.',
      "However, simply reading the word again is not very effective. Researchers have found that trying to remember it without looking — what they call active recall — is much more powerful, even when it feels harder. In other words, the effort is part of the learning.",
    ],
    glossary: [
      { en: 'researcher', es: 'investigador' },
      { en: 'unless', es: 'a menos que' },
      { en: 'lasts longer', es: 'dura más' },
      { en: 'in other words', es: 'en otras palabras' },
      { en: 'effort', es: 'esfuerzo' },
    ],
    questions: [
      { kind: 'mc', id: 'rq-fo-1', level: 'B1', prompt: 'According to the text, what happens if we do not review new information?', options: ['We remember it for years', 'We forget most of it in a few days', 'It becomes stronger', 'Nothing changes'], answer: 1, tag: 'reading_detail', explain: '"We forget most new information within a few days unless we review it."' },
      { kind: 'mc', id: 'rq-fo-2', level: 'B1', prompt: 'How does spaced repetition organize reviews?', options: ['Many times on the same day', 'With longer and longer gaps', 'Only once a month', 'Randomly'], answer: 1, tag: 'reading_detail', explain: 'Un día, unos días, un par de semanas: intervalos crecientes.' },
      { kind: 'mc', id: 'rq-fo-3', level: 'B1', prompt: 'What is the main idea of the last paragraph?', options: ['Reading is the best way to review', 'Trying to remember is more effective, even if harder', 'Learning should feel easy', 'Ebbinghaus was wrong'], answer: 1, tag: 'reading_inference', explain: '"The effort is part of the learning."' },
    ],
    summaryPrompt: 'Summarize the article in 2–3 sentences in English.',
  },
  {
    id: 'r-remote',
    title: 'Working from home: is it worth it?',
    level: 'B1',
    kind: 'Texto de opinión (trabajo)',
    paragraphs: [
      'Since 2020, millions of people have started working from home, at least part of the week. Many say they are happier because they save time and money on transport. A worker in Bogotá can easily spend two hours a day in traffic, so working remotely gives that time back.',
      'On the other hand, not everyone enjoys it. Some people feel lonely, and others find it difficult to separate work from their personal life. When your office is also your living room, it can be hard to stop working at the end of the day.',
      'For this reason, many companies now offer a hybrid model: employees go to the office two or three days a week and work from home on the other days. Although it is not perfect, it seems to combine the advantages of both options.',
    ],
    glossary: [
      { en: 'at least', es: 'al menos' },
      { en: 'on the other hand', es: 'por otro lado' },
      { en: 'lonely', es: 'solo/a (sentimiento de soledad)' },
      { en: 'hybrid model', es: 'modelo híbrido' },
    ],
    questions: [
      { kind: 'mc', id: 'rq-re-1', level: 'B1', prompt: 'What is one advantage of working from home mentioned in the text?', options: ['Higher salaries', 'Saving time on transport', 'More meetings', 'Bigger offices'], answer: 1, tag: 'reading_detail', explain: '"They save time and money on transport."' },
      { kind: 'mc', id: 'rq-re-2', level: 'B1', prompt: 'Why do some people find remote work difficult?', options: ['The internet is slow', 'It is hard to separate work and personal life', 'They have to travel more', 'They earn less'], answer: 1, tag: 'reading_detail', explain: '"Difficult to separate work from their personal life."' },
      { kind: 'mc', id: 'rq-re-3', level: 'B1', prompt: 'What is the writer’s conclusion about the hybrid model?', options: ['It is perfect', 'It is a useful compromise', 'It does not work', 'Companies do not like it'], answer: 1, tag: 'reading_inference', explain: '"Although it is not perfect, it seems to combine the advantages…"' },
    ],
    summaryPrompt: 'Do you prefer working from home or at the office? Write 3 sentences with "because" and "however".',
  },
]

export const READING: ReadingItem[] = [...READING_1, ...READING_2, ...READING_3, ...READING_4]

export const READING_BY_ID = new Map(READING.map((r) => [r.id, r]))
