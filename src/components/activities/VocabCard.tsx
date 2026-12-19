import type { VocabItem } from '../../content/types'
import { Badge, Card } from '../ui'
import { SpeakButton } from './SpeakButton'

const TYPE_LABEL: Record<VocabItem['type'], string> = {
  word: 'palabra',
  phrasal: 'phrasal verb',
  collocation: 'collocation',
  expression: 'expresión',
  connector: 'conector',
}

/** Full vocabulary entry: translation, meaning, context, structure, collocations, 3 example types, audio. */
export function VocabCard({ v }: { v: VocabItem }) {
  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xl font-semibold">{v.en}</p>
          <p className="text-zinc-600 dark:text-zinc-300">{v.es}</p>
        </div>
        <SpeakButton text={v.en.replace(/\(.*?\)/g, '')} />
      </div>
      <div className="mt-2 flex flex-wrap gap-1.5">
        <Badge tone="accent">{TYPE_LABEL[v.type]}</Badge>
        <Badge>{v.level}</Badge>
        <Badge>{v.topic}</Badge>
      </div>
      <p className="mt-3 text-sm">{v.meaning}</p>
      <dl className="mt-3 space-y-2 text-sm">
        <div>
          <dt className="text-xs text-zinc-500">Cuándo se usa</dt>
          <dd>{v.context}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500">Estructura</dt>
          <dd className="font-mono text-[0.8125rem]">{v.structure}</dd>
        </div>
        <div>
          <dt className="text-xs text-zinc-500">Se combina con</dt>
          <dd>{v.collocations.join(' · ')}</dd>
        </div>
      </dl>
      <div className="mt-3 space-y-2">
        {[
          { k: '+', t: v.affirmative },
          { k: '?', t: v.interrogative },
          { k: '−', t: v.negative ?? '' },
        ].filter((e) => e.t).map((e) => (
          <div key={e.k} className="flex items-center gap-2 rounded-lg bg-zinc-50 px-3 py-2 dark:bg-zinc-800/60">
            <span className="w-4 text-center text-sm font-semibold text-zinc-400">{e.k}</span>
            <span className="flex-1 text-[0.9375rem]">{e.t}</span>
            <SpeakButton text={e.t} className="h-8 px-2" />
          </div>
        ))}
      </div>
    </Card>
  )
}
