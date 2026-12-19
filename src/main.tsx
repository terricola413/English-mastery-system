import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'

// Apply the saved text size before the first paint (the profile loads a moment later).
try {
  const s = Number(localStorage.getItem('ems-font-scale'))
  if (s >= 1) document.documentElement.style.fontSize = `${s * 100}%`
} catch {
  /* private mode */
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
