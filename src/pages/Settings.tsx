import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Notice, PageHeader, SectionTitle, cx } from '../components/ui'
import type { Accent } from '../content/types'
import { downloadBackup, importData, requestPersistence } from '../db/backup'
import { resetAll, updateProfile } from '../db/repo'
import { useProfile } from '../hooks/useData'
import { sttSupported } from '../speech/stt'
import { englishVoices, getVoices, hasAccent, speak, ttsSupported } from '../speech/tts'

const ACCENTS: { a: Accent; label: string }[] = [
  { a: 'en-US', label: 'EE. UU.' },
  { a: 'en-GB', label: 'Reino Unido' },
  { a: 'en-AU', label: 'Australia' },
  { a: 'en-IN', label: 'India' },
]

function Segmented<T extends string | number>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex gap-1.5">
      {options.map((o) => (
        <button
          key={String(o.v)}
          onClick={() => onChange(o.v)}
          className={cx('h-9 flex-1 rounded-lg text-sm ring-1', value === o.v ? 'bg-accent-600 text-white ring-accent-600' : 'ring-zinc-200 dark:ring-zinc-700')}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

export default function Settings() {
  const profile = useProfile()
  const nav = useNavigate()
  const fileRef = useRef<HTMLInputElement>(null)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([])
  const [persisted, setPersisted] = useState<boolean | null>(null)
  const [msg, setMsg] = useState<{ tone: 'accent' | 'rose'; text: string } | null>(null)
  const [usage, setUsage] = useState<string | null>(null)

  useEffect(() => {
    void getVoices().then(setVoices)
    void requestPersistence().then(setPersisted)
    void navigator.storage?.estimate?.().then((e) => {
      if (e.usage !== undefined) setUsage(`${(e.usage / 1024 / 1024).toFixed(1)} MB usados`)
    })
  }, [])

  if (!profile) return null
  const en = englishVoices(voices)

  return (
    <div>
      <PageHeader title="Ajustes" />

      <SectionTitle>Estudio</SectionTitle>
      <Card className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-medium">Minutos diarios</p>
          <Segmented
            value={profile.dailyMinutes}
            options={[20, 30, 45, 60, 90].map((v) => ({ v, label: `${v}` }))}
            onChange={(v) => updateProfile({ dailyMinutes: v })}
          />
        </div>
        <div>
          <p className="mb-1.5 text-sm font-medium">Días de estudio por semana (objetivo)</p>
          <Segmented value={profile.weeklyDaysGoal} options={[3, 4, 5, 6, 7].map((v) => ({ v, label: `${v}` }))} onChange={(v) => updateProfile({ weeklyDaysGoal: v })} />
        </div>
      </Card>

      <SectionTitle>Apariencia</SectionTitle>
      <Card>
        <Segmented
          value={profile.theme}
          options={[
            { v: 'system', label: 'Sistema' },
            { v: 'light', label: 'Claro' },
            { v: 'dark', label: 'Oscuro' },
          ]}
          onChange={(v) => updateProfile({ theme: v })}
        />
      </Card>

      <SectionTitle>Audio y voz</SectionTitle>
      <Card className="space-y-4">
        {!ttsSupported() ? (
          <Notice tone="amber">Este navegador no tiene síntesis de voz. Los ejercicios de listening no estarán disponibles aquí.</Notice>
        ) : (
          <>
            <div>
              <p className="mb-1.5 text-sm font-medium">Ajuste general de velocidad</p>
              <Segmented
                value={profile.voiceRate}
                options={[0.85, 1, 1.1].map((v) => ({ v, label: `${v}×` }))}
                onChange={(v) => updateProfile({ voiceRate: v })}
              />
              <p className="mt-1 text-xs text-zinc-500">Se multiplica por la velocidad de cada ejercicio.</p>
            </div>
            <div>
              <p className="mb-1.5 text-sm font-medium">Acentos disponibles en este dispositivo ({en.length} voces en inglés)</p>
              <div className="grid grid-cols-2 gap-2">
                {ACCENTS.map(({ a, label }) => (
                  <Button
                    key={a}
                    variant="secondary"
                    disabled={!hasAccent(voices, a)}
                    onClick={() => speak("Hi! This is how I sound. Let's practice together.", { accent: a, rate: profile.voiceRate })}
                  >
                    {label} {hasAccent(voices, a) ? '▶' : '(no instalado)'}
                  </Button>
                ))}
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                En iPhone puedes descargar más voces (incluidas las de mejor calidad) en Ajustes → Accesibilidad → Contenido leído → Voces → Inglés.
              </p>
            </div>
          </>
        )}
        <p className="text-sm">
          Reconocimiento de voz: <strong>{sttSupported() ? 'disponible' : 'no disponible (responderás escribiendo)'}</strong>
        </p>
      </Card>

      <SectionTitle>Tus datos</SectionTitle>
      <Card className="space-y-3">
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Todo tu progreso se guarda en este dispositivo (IndexedDB). No hay cuentas ni servidores. Haz copias periódicas y guárdalas en iCloud
          Drive o Google Drive para no perder nada si cambias de teléfono.
        </p>
        <p className="text-xs text-zinc-500">
          Almacenamiento persistente: {persisted === null ? 'no soportado' : persisted ? 'concedido' : 'no concedido (instala la app para mayor seguridad)'}
          {usage && ` · ${usage}`}
          {profile.lastBackupAt && ` · Última copia: ${new Date(profile.lastBackupAt).toLocaleDateString('es-CO')}`}
        </p>
        <Button full onClick={() => downloadBackup().then(() => setMsg({ tone: 'accent', text: 'Copia descargada.' }))}>
          Exportar copia de seguridad (JSON)
        </Button>
        <Button full variant="secondary" onClick={() => fileRef.current?.click()}>
          Importar copia de seguridad
        </Button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={async (e) => {
            const f = e.target.files?.[0]
            e.target.value = ''
            if (!f) return
            if (!confirm('Importar reemplazará TODOS los datos actuales de este dispositivo por los de la copia. ¿Continuar?')) return
            try {
              await importData(JSON.parse(await f.text()))
              setMsg({ tone: 'accent', text: 'Datos importados correctamente.' })
            } catch (err) {
              setMsg({ tone: 'rose', text: (err as Error).message })
            }
          }}
        />
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
      </Card>

      <SectionTitle>Avanzado</SectionTitle>
      <Card className="space-y-2">
        <Button
          full
          variant="secondary"
          onClick={async () => {
            await updateProfile({ diagnosticDone: false })
            nav('/diagnostic')
          }}
        >
          Repetir el diagnóstico
        </Button>
        <Button
          full
          variant="danger"
          onClick={async () => {
            if (!confirm('Esto borra TODO tu progreso de este dispositivo. Haz una copia antes. ¿Borrar?')) return
            await resetAll()
            nav('/welcome')
          }}
        >
          Borrar todos los datos
        </Button>
      </Card>

      <SectionTitle>Acerca de</SectionTitle>
      <Card className="text-sm text-zinc-600 dark:text-zinc-400">
        English Mastery System v0.2 (Etapa B). Aplicación independiente: funciona sin Claude, sin cuentas y sin conexión (excepto el
        reconocimiento de voz). Las funciones con IA son opcionales y aún no están activadas.
      </Card>
    </div>
  )
}
