import { useEffect } from 'react'
import { HashRouter, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { cx } from './components/ui'
import { requestPersistence } from './db/backup'
import { getProfile } from './db/repo'
import { useOnline, useProfile } from './hooks/useData'
import Diagnostic from './pages/Diagnostic'
import DiagnosticResult from './pages/DiagnosticResult'
import Exam from './pages/Exam'
import Library from './pages/Library'
import Progress from './pages/Progress'
import Pronunciation from './pages/Pronunciation'
import Dictation from './pages/Dictation'
import Writings from './pages/Writings'
import Phrases from './pages/Phrases'
import Express from './pages/Express'
import VerbPractice from './pages/Verbs'
import Mistakes, { MistakePractice } from './pages/Mistakes'
import Report from './pages/Report'
import ReviewPage from './pages/ReviewPage'
import SessionRunner from './pages/SessionRunner'
import Settings from './pages/Settings'
import Today from './pages/Today'
import Welcome from './pages/Welcome'
import { setPreferredVoices } from './speech/tts'

export const FONT_SCALE_KEY = 'ems-font-scale'
export function applyFontScale(scale: number | undefined) {
  const s = scale && scale >= 1 ? scale : 1
  document.documentElement.style.fontSize = `${s * 100}%`
  try {
    localStorage.setItem(FONT_SCALE_KEY, String(s))
  } catch {
    /* private mode */
  }
}

function useTheme(theme: 'system' | 'light' | 'dark' | undefined) {
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const apply = () => {
      const dark = theme === 'dark' || ((theme ?? 'system') === 'system' && mq.matches)
      document.documentElement.classList.toggle('dark', dark)
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#09090b' : '#fafafa')
    }
    apply()
    mq.addEventListener('change', apply)
    return () => mq.removeEventListener('change', apply)
  }, [theme])
}

const NAV = [
  { to: '/', label: 'Hoy', icon: 'M3 10.5 10 4l7 6.5V17a1 1 0 0 1-1 1h-4v-5H8v5H4a1 1 0 0 1-1-1v-6.5Z' },
  { to: '/review', label: 'Repasar', icon: 'M4 4h12v3H4zM4 9h12v3H4zM4 14h8v3H4z' },
  { to: '/library', label: 'Biblioteca', icon: 'M3 4.5A1.5 1.5 0 0 1 4.5 3H9v14H4.5A1.5 1.5 0 0 1 3 15.5v-11ZM11 3h4.5A1.5 1.5 0 0 1 17 4.5v11a1.5 1.5 0 0 1-1.5 1.5H11V3Z' },
  { to: '/progress', label: 'Progreso', icon: 'M3 17h14M5 14V9M9 14V5M13 14v-3M17 14V7' },
  { to: '/settings', label: 'Ajustes', icon: 'M10 6.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7ZM10 1v3M10 16v3M1 10h3M16 10h3M3.6 3.6l2.1 2.1M14.3 14.3l2.1 2.1M3.6 16.4l2.1-2.1M14.3 5.7l2.1-2.1' },
]

function BottomNav() {
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/90 backdrop-blur dark:border-zinc-800 dark:bg-zinc-950/90">
      <div className="mx-auto flex max-w-xl">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.to === '/'}
            className={({ isActive }) =>
              cx('flex flex-1 flex-col items-center gap-1 py-2.5 text-[0.6875rem] font-medium', isActive ? 'text-accent-600 dark:text-accent-400' : 'text-zinc-500')
            }
          >
            <svg viewBox="0 0 20 20" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d={n.icon} />
            </svg>
            {n.label}
          </NavLink>
        ))}
      </div>
    </nav>
  )
}

function Shell() {
  const profile = useProfile()
  const online = useOnline()
  const loc = useLocation()
  useTheme(profile?.theme)
  useEffect(() => {
    if (profile) applyFontScale(profile.fontScale)
  }, [profile?.fontScale]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => setPreferredVoices(profile?.voices), [profile?.voices])

  useEffect(() => {
    void getProfile()
    void requestPersistence()
  }, [])

  if (profile === undefined) return <div className="p-8 text-center text-sm text-zinc-500">Cargando…</div>

  const inFlow = loc.pathname.startsWith('/welcome') || loc.pathname.startsWith('/diagnostic') || loc.pathname.startsWith('/session') || loc.pathname.startsWith('/exam') || loc.pathname.startsWith('/pronunciation') || loc.pathname.startsWith('/dictation') || loc.pathname.startsWith('/errors/') || loc.pathname.startsWith('/phrases/') || loc.pathname.startsWith('/express') || loc.pathname.startsWith('/verbs/')
  if (!profile?.onboardingDone && !loc.pathname.startsWith('/welcome')) return <Navigate to="/welcome" replace />
  if (profile?.onboardingDone && !profile.diagnosticDone && !loc.pathname.startsWith('/diagnostic')) return <Navigate to="/diagnostic" replace />

  return (
    <div className="safe-top mx-auto min-h-dvh max-w-xl">
      {!online && (
        <div className="sticky top-0 z-30 bg-zinc-900 px-4 py-1.5 text-center text-xs text-zinc-100 dark:bg-zinc-800">
          Sin conexión · todo funciona menos el reconocimiento de voz
        </div>
      )}
      <main className={cx('px-4', inFlow ? 'pb-8' : 'pb-28')}>
        <Routes>
          <Route path="/" element={<Today />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/diagnostic" element={<Diagnostic />} />
          <Route path="/diagnostic/result" element={<DiagnosticResult />} />
          <Route path="/session/:id" element={<SessionRunner />} />
          <Route path="/review" element={<ReviewPage />} />
          <Route path="/library" element={<Library />} />
          <Route path="/exam" element={<Exam />} />
          <Route path="/report" element={<Report />} />
          <Route path="/pronunciation/:id" element={<Pronunciation />} />
          <Route path="/dictation/:id" element={<Dictation />} />
          <Route path="/errors" element={<Mistakes />} />
          <Route path="/writings" element={<Writings />} />
          <Route path="/phrases/:id" element={<Phrases />} />
          <Route path="/express" element={<Express />} />
          <Route path="/verbs/:group" element={<VerbPractice />} />
          <Route path="/errors/:tag" element={<MistakePractice />} />
          <Route path="/progress" element={<Progress />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      {!inFlow && <BottomNav />}
    </div>
  )
}

export default function App() {
  return (
    <HashRouter>
      <Shell />
    </HashRouter>
  )
}
