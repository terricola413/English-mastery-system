export const SKILLS = [
  'listening',
  'speaking',
  'reading',
  'writing',
  'vocabulary',
  'grammar',
  'pronunciation',
] as const
export type Skill = (typeof SKILLS)[number]

export const SKILL_LABEL: Record<Skill, string> = {
  listening: 'Listening',
  speaking: 'Speaking',
  reading: 'Reading',
  writing: 'Writing',
  vocabulary: 'Vocabulary',
  grammar: 'Grammar',
  pronunciation: 'Pronunciation',
}

export type Cefr = 'A1' | 'A2' | 'A2+' | 'B1' | 'B1+' | 'B2'

export type Accent = 'en-US' | 'en-GB' | 'en-AU' | 'en-IN'

interface ExerciseBase {
  id: string
  /** Error tag recorded when the learner fails this item. */
  tag?: string
  /** Short explanation in Spanish shown after answering. */
  explain: string
  level: Cefr
}

export interface McExercise extends ExerciseBase {
  kind: 'mc'
  prompt: string
  promptEs?: string
  options: string[]
  answer: number
}

export interface GapExercise extends ExerciseBase {
  kind: 'gap'
  /** Sentence with ___ marking the gap. */
  sentence: string
  hint?: string
  answers: string[]
}

export interface OrderExercise extends ExerciseBase {
  kind: 'order'
  es: string
  /** Words in the correct order. They are shuffled at display time. */
  words: string[]
  /** Other accepted full sentences. */
  alt?: string[]
}

export interface TranslateExercise extends ExerciseBase {
  kind: 'translate'
  es: string
  answers: string[]
}

export interface TransformExercise extends ExerciseBase {
  kind: 'transform'
  instruction: string
  source: string
  answers: string[]
}

export type Exercise = McExercise | GapExercise | OrderExercise | TranslateExercise | TransformExercise

export interface VocabItem {
  id: string
  en: string
  es: string
  type: 'word' | 'phrasal' | 'collocation' | 'expression' | 'connector'
  level: Cefr
  topic: string
  /** Simple explanation in Spanish. */
  meaning: string
  /** When/where it is used. */
  context: string
  structure: string
  collocations: string[]
  affirmative: string
  interrogative: string
  negative?: string
  /** Exact text inside `affirmative` that is blanked for active recall. */
  gap: string
}

export interface GrammarTopic {
  id: string
  title: string
  titleEs: string
  level: Cefr
  objective: string
  explanation: string[]
  structure: { label: string; form: string }[]
  examples: { en: string; es: string }[]
  usage: string[]
  commonErrors: { wrong: string; right: string; why: string }[]
  vocabIds: string[]
  comprehension: McExercise[]
  practice: Exercise[]
  production: { promptEs: string; checklist: string[]; model: string }
  check: Exercise[]
  /** Spanish→English prompts used in speaking blocks. */
  sayIt: { es: string; answers: string[] }[]
}

export interface ListeningLine {
  speaker: string
  text: string
  es: string
}

export interface ListeningItem {
  id: string
  title: string
  level: Cefr
  situation: string
  speakers: Record<string, Accent>
  lines: ListeningLine[]
  questions: McExercise[]
  /** Dictation gaps: line index + exact word(s) removed. */
  gaps: { line: number; text: string }[]
  glossary: { en: string; es: string; line: number }[]
  shadow: number[]
}

export interface ReadingItem {
  id: string
  title: string
  level: Cefr
  kind: string
  paragraphs: string[]
  glossary: { en: string; es: string }[]
  questions: McExercise[]
  summaryPrompt: string
}

export interface DiagnosticItem {
  id: string
  skill: 'vocabulary' | 'grammar' | 'listening' | 'reading'
  level: Cefr
  /** For listening: text spoken by TTS. For reading: passage shown. */
  stimulus?: { text: string; accent?: Accent; rate?: number }
  q: McExercise
}
