/**
 * Swappable AI integration. The core app never calls an AI provider.
 *
 * Future optional features (conversation partner, free-writing correction) will
 * implement this interface through a small server-side proxy that keeps the API
 * key out of the browser. Until the learner enables one, `NoAIProvider` is used
 * and those features show that they are unavailable instead of faking output.
 */

export interface ChatTurn {
  role: 'user' | 'assistant'
  content: string
}

export interface Correction {
  original: string
  corrected: string
  explanationEs: string
  tag?: string
}

export interface AIProvider {
  readonly id: string
  readonly available: boolean
  converse(scenario: string, level: string, history: ChatTurn[]): Promise<{ reply: string; corrections: Correction[] }>
  correctWriting(text: string, level: string): Promise<Correction[]>
}

export class NoAIProvider implements AIProvider {
  readonly id = 'none'
  readonly available = false
  async converse(): Promise<never> {
    throw new Error('IA no configurada')
  }
  async correctWriting(): Promise<never> {
    throw new Error('IA no configurada')
  }
}

export const ai: AIProvider = new NoAIProvider()
