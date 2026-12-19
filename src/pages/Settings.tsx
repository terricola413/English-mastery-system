import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Notice, PageHeader, SectionTitle, cx } from '../components/ui'
import type { Accent } from '../content/types'
import { canShareFile, downloadBackup, importData, prepareBackupFile, requestPersistence, shareBackup } from '../db/backup'
import { resetAll, updateProfile } from '../db/repo'
import { useProfile } from '../hooks/useData'
import { sttSupported } from '../speech/stt'
import { getVoices, pickVoice, speak, ttsSupported, voiceScore, voicesForAccent } from '../speech/tts'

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
  const [backupFile, setBackupFile] = useState<File | null>(null)
  const refreshBackup = () => void prepareBackupFile().then(setBackupFile, () => setBackupFile(null))
  useEffect(refreshBackup, [])

  useEffect(() => {
    void getVoices().then(setVoices)
    void requestPersistence().then(setPersisted)
    void navigator.storage?.estimate?.().then((e) => {
      if (e.usage !== undefined) setUsage(`${(e.usage / 1024 / 1024).toFixed(1)} MB usados`)
    })
  }, [])

  if (!profile) return null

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
        <div className="mt-4">
          <p className="mb-1.5 text-sm font-medium">Tamaño de letra</p>
          <Segmented
            value={profile.fontScale ?? 1}
            options={[
              { v: 1, label: 'Normal' },
              { v: 1.125, label: 'Grande' },
              { v: 1.25, label: 'Muy grande' },
            ]}
            onChange={(v) => updateProfile({ fontScale: v })}
          />
          <p className="mt-2 rounded-xl bg-zinc-50 p-3 text-[0.9375rem] leading-relaxed dark:bg-zinc-800/50">
            I usually go to work by bus. <span className="text-zinc-500">· Normalmente voy al trabajo en bus.</span>
          </p>
        </div>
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
            <div className="space-y-3">
              <p className="text-sm font-medium">Voz para cada acento</p>
              {ACCENTS.map(({ a, label }) => {
                const list = voicesForAccent(voices, a)
                const current = pickVoice(voices, a)
                return (
                  <div key={a}>
                    <p className="mb-1 text-xs text-zinc-500">{label}</p>
                    {list.length === 0 ? (
                      <p className="text-sm text-zinc-400">No instalado: se usará otra voz en inglés.</p>
                    ) : (
                      <div className="flex gap-2">
                        <select
                          value={current?.name ?? ''}
                          onChange={(e) => updateProfile({ voices: { ...profile.voices, [a]: e.target.value } })}
                          className="min-w-0 flex-1 rounded-lg bg-white px-3 py-2 text-[0.9375rem] ring-1 ring-zinc-200 dark:bg-zinc-900 dark:ring-zinc-700"
                        >
                          {list.map((v) => (
                            <option key={v.name} value={v.name}>
                              {v.name}
                              {voiceScore(v) >= 30 ? ' ★' : ''}
                            </option>
                          ))}
                        </select>
                        <Button
                          variant="secondary"
                          onClick={() =>
                            speak("Hi! I'm going to help you practice. Let's get started.", { voice: current, rate: profile.voiceRate })
                          }
                        >
                          ▶
                        </Button>
                      </div>
                    )}
                  </div>
                )
              })}
              <Notice>
                <strong>¿Voces robóticas?</strong> Descarga voces de alta calidad (gratis) en el iPhone: Ajustes → Accesibilidad → Contenido
                leído → Voces → Inglés. Elige por ejemplo <em>Ava (Premium)</em> o <em>Zoe (Premium)</em> (EE. UU.), <em>Serena (Premium)</em>{' '}
                o <em>Daniel (Mejorada)</em> (Reino Unido), <em>Matilda (Premium)</em> (Australia). Después vuelve aquí y selecciónalas. Las
                marcadas con ★ son de alta calidad.
              </Notice>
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
        {canShareFile(backupFile) && (
          <>
            <Button
              full
              onClick={() =>
                shareBackup(backupFile!).then(
                  (r) => {
                    if (r === 'shared') setMsg({ tone: 'accent', text: 'Copia guardada. Si la guardaste en iCloud Drive, también estará a salvo si cambias de teléfono.' })
                    refreshBackup()
                  },
                  (e: Error) => setMsg({ tone: 'rose', text: `No se pudo compartir la copia (${e.message}). Usa “Descargar archivo”.` }),
                )
              }
            >
              Guardar copia (Archivos, iCloud, WhatsApp…)
            </Button>
            <p className="text-xs text-zinc-500">
              Se abre el menú Compartir del teléfono. Elige “Guardar en Archivos” → iCloud Drive, o envíatela por WhatsApp o correo.
            </p>
          </>
        )}
        <Button
          full
          variant={canShareFile(backupFile) ? 'secondary' : undefined}
          onClick={() => downloadBackup().then(() => { setMsg({ tone: 'accent', text: 'Copia descargada.' }); refreshBackup() })}
        >
          {canShareFile(backupFile) ? 'Descargar archivo (JSON)' : 'Exportar copia de seguridad (JSON)'}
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
              refreshBackup()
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
        English Mastery System v0.18 (Etapa B). Aplicación independiente: funciona sin Claude, sin cuentas y sin conexión (excepto el
        reconocimiento de voz). Las funciones con IA son opcionales y aún no están activadas.
      </Card>
    </div>
  )
}
