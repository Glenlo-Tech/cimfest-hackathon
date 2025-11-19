export type ProducerTaskType =
  | 'create_music'
  | 'extend_music'
  | 'cover_music'
  | 'replace_music'
  | 'swap_music_vocals'
  | 'swap_music_sound'
  | 'music_variation'

export interface ProducerCreatePayload {
  task_type: ProducerTaskType
  sound?: string
  lyrics?: string
  make_instrumental?: boolean
  mv?: string
  title?: string
  cover_url?: string
  seed?: string
  lyrics_strength?: number
  sound_strength?: number
  weirdness?: number
  clip_id?: string
  starts_at?: number
  ends_at?: number
  cover_strength?: number
}

export interface ProducerClip {
  clip_id: string
  title?: string
  sound?: string
  lyrics?: string
  image_url?: string
  audio_url?: string
  video_url?: string | null
  created_at?: string
  mv?: string
  duration?: number
}

export interface ProducerTaskResponse {
  message: string
  task_id: string
}

export interface ProducerTaskStatus {
  code: number
  data?: ProducerClip[]
  message?: string
  type?: string
  error?: string
}

export async function createProducerTask(payload: ProducerCreatePayload): Promise<ProducerTaskResponse> {
  const res = await fetch('/api/producer/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Producer create failed (${res.status}): ${text || res.statusText}`)
  }
  return (await res.json()) as ProducerTaskResponse
}

export async function getProducerTask(taskId: string): Promise<ProducerTaskStatus> {
  const res = await fetch(`/api/producer/task/${taskId}`, { headers: { Accept: 'application/json' } })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Producer task fetch failed (${res.status}): ${text || res.statusText}`)
  }
  return (await res.json()) as ProducerTaskStatus
}

export async function pollProducerTask(
  taskId: string,
  { intervalMs = 7000, maxAttempts = 24 }: { intervalMs?: number; maxAttempts?: number } = {}
): Promise<ProducerClip[] | null> {
  for (let i = 0; i < maxAttempts; i++) {
    const status = await getProducerTask(taskId)
    if (status.code === 200 && status.data && status.data.length > 0) {
      return status.data
    }
    if (status.code === 202 || status.type === 'not_ready') {
      await new Promise((r) => setTimeout(r, intervalMs))
      continue
    }
    // For 404/other codes, small delay and continue
    await new Promise((r) => setTimeout(r, intervalMs))
  }
  return null
}
