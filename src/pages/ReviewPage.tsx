import { useLiveQuery } from 'dexie-react-hooks'
import { useState } from 'react'
import { ReviewQueue } from '../components/activities/ReviewQueue'
import { Button, Card, IdleBanner, PageHeader, Stat, cx } from '../components/ui'
import { db } from '../db/db'
import { cardStatus } from '../engine/srs'
import { formatMinutes } from '../engine/stats'
import { useStudyTimer } from '../hooks/useStudyTimer'

export default function ReviewPage() {
  const [running, setRunning] = useState(false)
  const [round, setRound] = useState(0)
  const timer = useStudyTimer('review', running)
  const counts = useLiveQuery(async () => {
    const now = Date.now()
    const cards = await db.cards.toArray()
    const c = { due: 0, learning: 0, known: 0, mature: 0, new: 0 }
    for (const card of cards) c[cardStatus(card, now)]++
    const tomorrow = cards.filter((x) => x.due > now && x.due < now + 86_400_000).length
    return { ...c, total: cards.length, tomorrow }
  }, [round])

  return (
    <div>
      <PageHeader title="Repasar" subtitle="Repetición espaciada con recuerdo activo" />
      {!running ? (
        <>
          {counts && (
            <div className="grid grid-cols-2 gap-2">
              <Stat label="Pendientes ahora" value={counts.due + counts.new} />
              <Stat label="Próximas 24 h" value={counts.tomorrow} />
              <Stat label="Aprendiendo" value={counts.learning + counts.known} sub="intervalo < 21 días" />
              <Stat label="Consolidadas" value={counts.mature} sub="intervalo ≥ 21 días" />
            </div>
          )}
          <Card className="mt-4">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Escribe la respuesta antes de verla. Si aciertas rápido, el intervalo crece; si fallas, la tarjeta vuelve hoy y luego mañana.
            </p>
            <Button full className="mt-3" disabled={!counts || counts.due + counts.new === 0} onClick={() => setRunning(true)}>
              {counts && counts.due + counts.new > 0 ? 'Empezar repaso' : 'Nada pendiente por ahora'}
            </Button>
          </Card>
        </>
      ) : (
        <Card>
          <div className="mb-3 flex items-center justify-between text-xs">
            <span className="text-zinc-500">Este tiempo cuenta para tu meta diaria</span>
            <span className={cx('tabular-nums', timer.idle ? 'text-amber-600 dark:text-amber-400' : 'text-zinc-500')}>
              {timer.idle ? '⏸ ' : ''}
              {formatMinutes(timer.seconds)}
            </span>
          </div>
          {timer.idle && (
            <div className="mb-3">
              <IdleBanner minutes={timer.threshold / 60} />
            </div>
          )}
          <ReviewQueue
            onFinish={() => {
              setRunning(false)
              setRound(round + 1)
            }}
          />
        </Card>
      )}
    </div>
  )
}
