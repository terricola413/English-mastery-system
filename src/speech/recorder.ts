/** Records the learner's own voice (MediaRecorder) so they can compare it with the model. Nothing is uploaded or stored. */

let recording = 0
let playing = 0
/** True while recording or playing back the learner's voice (counts as active study time). */
export const isRecordingOrPlaying = () => recording > 0 || playing > 0

export function recorderSupported(): boolean {
  return typeof window !== 'undefined' && !!navigator.mediaDevices?.getUserMedia && typeof window.MediaRecorder !== 'undefined'
}

function pickMime(): string | undefined {
  const opts = ['audio/mp4', 'audio/webm;codecs=opus', 'audio/webm', 'audio/ogg']
  return opts.find((m) => window.MediaRecorder.isTypeSupported?.(m))
}

export interface RecordingHandle {
  /** Resolves with a playable URL once stopped. */
  result: Promise<string>
  stop: () => void
}

/** Starts recording; stops by itself after `maxMs`. The microphone is released as soon as it stops. */
export async function startRecording(maxMs = 15000): Promise<RecordingHandle> {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } })
  const mime = pickMime()
  const rec = new MediaRecorder(stream, mime ? { mimeType: mime } : undefined)
  const chunks: Blob[] = []
  recording++
  let timer: ReturnType<typeof setTimeout> | undefined
  const result = new Promise<string>((resolve, reject) => {
    rec.ondataavailable = (e) => e.data.size && chunks.push(e.data)
    rec.onstop = () => {
      clearTimeout(timer)
      recording = Math.max(0, recording - 1)
      stream.getTracks().forEach((t) => t.stop())
      if (!chunks.length) return reject(new Error('empty'))
      resolve(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || mime || 'audio/mp4' })))
    }
    rec.onerror = () => {
      recording = Math.max(0, recording - 1)
      stream.getTracks().forEach((t) => t.stop())
      reject(new Error('recorder'))
    }
  })
  rec.start()
  timer = setTimeout(() => rec.state !== 'inactive' && rec.stop(), maxMs)
  return { result, stop: () => rec.state !== 'inactive' && rec.stop() }
}

/** Plays a recording and resolves when it ends. */
export function playRecording(url: string): Promise<void> {
  return new Promise((resolve) => {
    const a = new Audio(url)
    playing++
    const done = () => {
      playing = Math.max(0, playing - 1)
      resolve()
    }
    a.onended = done
    a.onerror = done
    a.play().catch(done)
  })
}
