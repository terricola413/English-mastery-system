import type { PlannedBlock } from '../../db/db'

export interface BlockResult {
  score?: number
  summary?: string
  skipped?: boolean
}

export interface BlockProps {
  block: PlannedBlock
  sessionId: string
  onComplete: (r: BlockResult) => void
}
