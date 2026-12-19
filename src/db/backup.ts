import { db, SCHEMA_VERSION, TABLES, type TableName } from './db'

export const APP_ID = 'english-mastery-system'

export interface BackupFile {
  app: typeof APP_ID
  schemaVersion: number
  exportedAt: string
  data: Record<TableName, unknown[]>
}

export async function exportData(): Promise<BackupFile> {
  const data = {} as Record<TableName, unknown[]>
  await db.transaction('r', db.tables, async () => {
    for (const t of TABLES) data[t] = await db.table(t).toArray()
  })
  return { app: APP_ID, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString(), data }
}

export function validateBackup(raw: unknown): BackupFile {
  if (!raw || typeof raw !== 'object') throw new Error('El archivo no es un JSON válido.')
  const b = raw as Partial<BackupFile>
  if (b.app !== APP_ID) throw new Error('Este archivo no es una copia de English Mastery System.')
  if (typeof b.schemaVersion !== 'number' || b.schemaVersion > SCHEMA_VERSION)
    throw new Error('La copia es de una versión más nueva de la app. Actualiza la app antes de importarla.')
  if (!b.data || typeof b.data !== 'object') throw new Error('La copia no contiene datos.')
  for (const t of TABLES) {
    const rows = (b.data as Record<string, unknown>)[t]
    if (rows !== undefined && !Array.isArray(rows)) throw new Error(`Tabla "${t}" con formato inválido.`)
  }
  return b as BackupFile
}

/** Replaces all local data with the backup, atomically. */
export async function importData(raw: unknown) {
  const b = validateBackup(raw)
  await db.transaction('rw', db.tables, async () => {
    for (const t of TABLES) {
      await db.table(t).clear()
      const rows = b.data[t] ?? []
      if (rows.length) await db.table(t).bulkPut(rows)
    }
  })
  await db.profile.update('me', { lastBackupAt: Date.now() })
}

const backupName = (iso: string) => `english-mastery-backup-${iso.slice(0, 10)}.json`

/** Builds the backup as a File ahead of time: iOS only opens the share sheet right after a tap, so there is no time to read the database then. */
export async function prepareBackupFile(): Promise<File> {
  const data = await exportData()
  return new File([JSON.stringify(data)], backupName(data.exportedAt), { type: 'application/json' })
}

export function canShareFile(file: File | null): boolean {
  return !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] })
}

/** Opens the system share sheet (iPhone: Guardar en Archivos, iCloud Drive, WhatsApp, Mail…). */
export async function shareBackup(file: File): Promise<'shared' | 'cancelled'> {
  try {
    await navigator.share({ files: [file], title: 'Copia de English Mastery' })
  } catch (e) {
    if ((e as Error).name === 'AbortError') return 'cancelled'
    throw e
  }
  await db.profile.update('me', { lastBackupAt: Date.now() })
  return 'shared'
}

export async function downloadBackup() {
  const file = await exportData()
  const blob = new Blob([JSON.stringify(file)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = backupName(file.exportedAt)
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
  await db.profile.update('me', { lastBackupAt: Date.now() })
}

/** Ask the browser not to evict our data under storage pressure. */
export async function requestPersistence(): Promise<boolean | null> {
  if (!navigator.storage?.persist) return null
  if (await navigator.storage.persisted()) return true
  return navigator.storage.persist()
}
