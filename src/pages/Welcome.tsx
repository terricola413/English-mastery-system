import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card } from '../components/ui'
import { updateProfile } from '../db/repo'

const STEPS = [
  { t: 'Repaso inteligente', d: 'Las palabras y estructuras que olvidas vuelven con más frecuencia (repetición espaciada). Las que dominas, cada vez menos.' },
  { t: 'Listening primero', d: 'Audios un poco por encima de tu nivel: escuchas sin texto, respondes, marcas lo que no entendiste, revisas y repites.' },
  { t: 'Gramática para comunicar', d: 'Cada tema se usa en situaciones reales y termina con una evaluación. Solo avanzas cuando la superas.' },
  { t: 'Aprende de tus errores', d: 'Cada error queda registrado por tipo. La siguiente sesión se arma con lo que más necesitas.' },
]

export default function Welcome() {
  const [step, setStep] = useState(0)
  const nav = useNavigate()

  if (step === 0)
    return (
      <div className="flex min-h-dvh flex-col justify-between py-10">
        <div>
          <div className="mb-8 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-600 text-lg font-bold text-white">EM</div>
          <h1 className="text-3xl font-semibold leading-tight tracking-tight">English Mastery System</h1>
          <p className="mt-3 text-[1.0625rem] text-zinc-600 dark:text-zinc-300">
            Tu sistema personal para pasar de A2 a un B1 sólido, y después a B2.
          </p>
          <p className="mt-4 text-sm text-zinc-500">
            Funciona en tu teléfono, guarda tu progreso en este dispositivo y no depende de ninguna suscripción.
          </p>
        </div>
        <Button full onClick={() => setStep(1)}>
          Empezar
        </Button>
      </div>
    )

  return (
    <div className="flex min-h-dvh flex-col justify-between py-10">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Cómo funciona</h1>
        <div className="mt-5 space-y-3">
          {STEPS.map((s, i) => (
            <Card key={i} className="flex gap-3">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-accent-50 text-sm font-semibold text-accent-700 dark:bg-accent-500/15 dark:text-accent-400">
                {i + 1}
              </div>
              <div>
                <p className="font-medium">{s.t}</p>
                <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{s.d}</p>
              </div>
            </Card>
          ))}
        </div>
        <p className="mt-5 text-sm text-zinc-500">
          Ahora haremos un diagnóstico corto (10–12 minutos) con ejercicios reales de vocabulario, gramática, lectura, listening y
          escritura. No hay preguntas sobre ti: tu nivel sale de tus respuestas. Usa audífonos o sube el volumen.
        </p>
      </div>
      <Button
        full
        className="mt-6"
        onClick={async () => {
          await updateProfile({ onboardingDone: true })
          nav('/diagnostic')
        }}
      >
        Hacer el diagnóstico
      </Button>
    </div>
  )
}
