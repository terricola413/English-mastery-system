import type { ButtonHTMLAttributes, ReactNode } from 'react'

export function cx(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(' ')
}

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

export function Button({
  variant = 'primary',
  className,
  full,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; full?: boolean }) {
  const styles: Record<Variant, string> = {
    primary: 'bg-accent-600 text-white hover:bg-accent-700 disabled:bg-zinc-300 dark:disabled:bg-zinc-700',
    secondary:
      'bg-white text-zinc-900 ring-1 ring-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-100 dark:ring-zinc-700 dark:hover:bg-zinc-800',
    ghost: 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800',
    danger: 'bg-rose-600 text-white hover:bg-rose-700',
  }
  return (
    <button
      className={cx(
        'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-[0.9375rem] font-medium transition active:scale-[0.98] disabled:opacity-60',
        styles[variant],
        full && 'w-full',
        className,
      )}
      {...rest}
    />
  )
}

export function Card({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('rounded-2xl bg-white p-4 ring-1 ring-zinc-200/70 dark:bg-zinc-900 dark:ring-zinc-800', className)}>
      {children}
    </div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-2 mt-6 flex items-center justify-between">
      <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">{children}</h2>
      {action}
    </div>
  )
}

export function ProgressBar({ value, className, tone = 'accent' }: { value: number; className?: string; tone?: 'accent' | 'green' | 'amber' | 'zinc' }) {
  const color = { accent: 'bg-accent-500', green: 'bg-emerald-500', amber: 'bg-amber-500', zinc: 'bg-zinc-400' }[tone]
  return (
    <div className={cx('h-2 w-full overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800', className)}>
      <div className={cx('h-full rounded-full transition-all', color)} style={{ width: `${Math.max(0, Math.min(100, value * 100))}%` }} />
    </div>
  )
}

export function Badge({ children, tone = 'zinc' }: { children: ReactNode; tone?: 'zinc' | 'accent' | 'green' | 'amber' | 'rose' }) {
  const t = {
    zinc: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300',
    accent: 'bg-accent-50 text-accent-700 dark:bg-accent-500/15 dark:text-accent-400',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-400',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-400',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400',
  }[tone]
  return <span className={cx('inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium', t)}>{children}</span>
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: ReactNode }) {
  return (
    <Card className="p-3">
      <div className="text-xs text-zinc-500 dark:text-zinc-400">{label}</div>
      <div className="mt-1 text-xl font-semibold tabular-nums">{value}</div>
      {sub && <div className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{sub}</div>}
    </Card>
  )
}

export function Notice({ children, tone = 'zinc' }: { children: ReactNode; tone?: 'zinc' | 'amber' | 'accent' | 'rose' }) {
  const t = {
    zinc: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-900 dark:text-zinc-300',
    amber: 'bg-amber-50 text-amber-800 dark:bg-amber-500/10 dark:text-amber-300',
    accent: 'bg-accent-50 text-accent-700 dark:bg-accent-500/10 dark:text-accent-400',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-500/10 dark:text-rose-300',
  }[tone]
  return <div className={cx('rounded-xl px-3 py-2.5 text-sm', t)}>{children}</div>
}

export function PageHeader({ title, subtitle, right }: { title: string; subtitle?: string; right?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3 pt-2">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{subtitle}</p>}
      </div>
      {right}
    </div>
  )
}

export function IdleBanner({ minutes }: { minutes: number }) {
  return (
    <div className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
      ⏸ Tiempo en pausa: no detectamos actividad en {minutes} min. Toca la pantalla para seguir; ese rato no cuenta como estudio.
    </div>
  )
}
