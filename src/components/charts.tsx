/** Lightweight SVG charts (no dependencies). */

export interface Series {
  name: string
  color: string
  points: { x: string; y: number }[]
}

const LEVEL_LINES = [
  { y: 22, label: 'A2' },
  { y: 35, label: 'A2+' },
  { y: 46, label: 'B1' },
  { y: 58, label: 'B1+' },
  { y: 70, label: 'B2' },
]

/** Line chart of skill estimates over time, with CEFR bands as reference lines. */
export function LineChart({ xs, series, height = 180 }: { xs: string[]; series: Series[]; height?: number }) {
  const W = 340
  const H = height
  const pad = { l: 30, r: 8, t: 8, b: 20 }
  const ys = series.flatMap((s) => s.points.map((p) => p.y))
  const minY = Math.max(0, Math.floor((Math.min(...ys, 30) - 6) / 10) * 10)
  const maxY = Math.min(100, Math.ceil((Math.max(...ys, 40) + 6) / 10) * 10)
  const x = (i: number) => pad.l + (xs.length <= 1 ? (W - pad.l - pad.r) / 2 : (i / (xs.length - 1)) * (W - pad.l - pad.r))
  const y = (v: number) => pad.t + (1 - (v - minY) / (maxY - minY)) * (H - pad.t - pad.b)
  const idx = new Map(xs.map((d, i) => [d, i]))
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Evolución por habilidad">
      {LEVEL_LINES.filter((l) => l.y > minY && l.y < maxY).map((l) => (
        <g key={l.label}>
          <line x1={pad.l} x2={W - pad.r} y1={y(l.y)} y2={y(l.y)} className="stroke-zinc-200 dark:stroke-zinc-800" strokeDasharray="3 3" />
          <text x={pad.l - 4} y={y(l.y) + 3} textAnchor="end" className="fill-zinc-400 text-[0.5625rem]">
            {l.label}
          </text>
        </g>
      ))}
      {xs.length > 0 && (
        <>
          <text x={pad.l} y={H - 4} className="fill-zinc-400 text-[0.5625rem]">{xs[0].slice(5)}</text>
          {xs.length > 1 && (
            <text x={W - pad.r} y={H - 4} textAnchor="end" className="fill-zinc-400 text-[0.5625rem]">{xs[xs.length - 1].slice(5)}</text>
          )}
        </>
      )}
      {series.map((s) => {
        const pts = s.points.filter((p) => idx.has(p.x)).map((p) => `${x(idx.get(p.x)!)},${y(p.y)}`)
        return (
          <g key={s.name}>
            {pts.length > 1 && <polyline points={pts.join(' ')} fill="none" stroke={s.color} strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />}
            {s.points.length > 0 && idx.has(s.points[s.points.length - 1].x) && (
              <circle cx={x(idx.get(s.points[s.points.length - 1].x)!)} cy={y(s.points[s.points.length - 1].y)} r={3} fill={s.color} />
            )}
          </g>
        )
      })}
    </svg>
  )
}

/** Bars for minutes per day, with an optional goal line. */
export function BarChart({ data, goal, height = 120 }: { data: { label: string; value: number }[]; goal?: number; height?: number }) {
  const W = 340
  const H = height
  const pad = { l: 4, r: 4, t: 8, b: 16 }
  const max = Math.max(goal ?? 0, ...data.map((d) => d.value), 1)
  const bw = (W - pad.l - pad.r) / data.length
  const y = (v: number) => pad.t + (1 - v / max) * (H - pad.t - pad.b)
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Minutos por día">
      {goal !== undefined && (
        <line x1={pad.l} x2={W - pad.r} y1={y(goal)} y2={y(goal)} className="stroke-amber-400" strokeDasharray="4 3" />
      )}
      {data.map((d, i) => (
        <g key={i}>
          <rect
            x={pad.l + i * bw + bw * 0.18}
            width={bw * 0.64}
            y={Math.min(y(d.value), H - pad.b - 2)}
            height={Math.max(2, H - pad.b - y(d.value))}
            rx={3}
            className={d.value > 0 ? 'fill-accent-500' : 'fill-zinc-200 dark:fill-zinc-800'}
          />
          <text x={pad.l + i * bw + bw / 2} y={H - 3} textAnchor="middle" className="fill-zinc-400 text-[0.5625rem]">
            {d.label}
          </text>
        </g>
      ))}
    </svg>
  )
}
