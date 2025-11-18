export interface CreateSongPayload {
  custom_mode: boolean
  prompt: string
  title?: string
  tags?: string
  style_weight?: number
  weirdness_constraint?: number
  negative_tags?: string
  gpt_description_prompt?: string
  make_instrumental?: boolean
  mv?: string
}

export interface CreateSongResponse {
  message: string
  task_id: string
}

export interface SonicClip {
  clip_id: string
  state: string
  title?: string
  tags?: string
  lyrics?: string
  image_url?: string
  audio_url?: string
  video_url?: string | null
  created_at?: string
  gpt_description_prompt?: string | null
  duration?: number | null
  negative_tags?: string
  style_weight?: number
  weirdness_constraint?: number
  mv?: string
}

export interface TaskStatusResponse {
  code: number
  data: SonicClip[]
  message: string
}

export async function createSong(payload: CreateSongPayload): Promise<CreateSongResponse> {
  const res = await fetch('/api/music/create', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Create failed (${res.status}): ${text || res.statusText}`)
  }
  return (await res.json()) as CreateSongResponse
}

export async function getTask(taskId: string): Promise<TaskStatusResponse | null> {
  const res = await fetch(`/api/music/task/${taskId}`, { headers: { Accept: 'application/json' } })
  if (res.status === 404) {
    // Not ready yet on provider side
    return null
  }
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    // Treat transient upstream errors as not-ready to keep polling
    return null
  }
  return (await res.json()) as TaskStatusResponse
}

export async function pollForAudio(
  taskId: string,
  {
    intervalMs = 15000,
    maxAttempts = 40,
    initialDelayMs = 30000,
  }: { intervalMs?: number; maxAttempts?: number; initialDelayMs?: number } = {}
): Promise<{ audioUrl?: string; imageUrl?: string; clip?: SonicClip } | null> {
  // Give the provider a little time to register the task
  if (initialDelayMs > 0) {
    await new Promise((r) => setTimeout(r, initialDelayMs))
  }

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const status = await getTask(taskId)
    if (status?.data && Array.isArray(status.data)) {
      const firstWithAudio = status.data.find((c) => c.audio_url)
      if (firstWithAudio?.audio_url) {
        return {
          audioUrl: firstWithAudio.audio_url,
          imageUrl: firstWithAudio.image_url,
          clip: firstWithAudio,
        }
      }
    }
    await new Promise((r) => setTimeout(r, intervalMs))
  }
  return null
}
