export interface GenerateAudioRequest {
  prompt: string
  duration: number
  sampleRate?: number
  outputFilename?: string
}

export interface GenerateAudioResponse {
  message: string
  output_path: string
  audio_url: string
}

const DEFAULT_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000'
const DEFAULT_TIMEOUT_MS = Number(process.env.NEXT_PUBLIC_API_TIMEOUT_MS ?? '0') || 0 // 0 = no timeout

export async function generateAudio(
  { prompt, duration, sampleRate = 32000, outputFilename }: GenerateAudioRequest,
  options?: { baseUrl?: string; timeoutMs?: number }
): Promise<GenerateAudioResponse> {
  const baseUrl = options?.baseUrl || DEFAULT_BASE_URL
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS

  // Only attach an AbortController if a positive timeout is provided
  const controller = timeoutMs > 0 ? new AbortController() : undefined
  const timer = timeoutMs > 0 ? setTimeout(() => controller?.abort(), timeoutMs) : undefined

  try {
    const res = await fetch(`${baseUrl}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        prompt,
        duration,
        sample_rate: sampleRate,
        output_filename: outputFilename || `${Date.now()}.wav`,
      }),
      ...(controller ? { signal: controller.signal } : {}),
    })

    if (!res.ok) {
      const text = await res.text().catch(() => '')
      throw new Error(`Generate failed (${res.status}): ${text || res.statusText}`)
    }

    const data = (await res.json()) as GenerateAudioResponse

    if (!data?.audio_url) {
      throw new Error('Generate succeeded but no audio_url returned')
    }

    return data
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      throw new Error('The request timed out. Increase NEXT_PUBLIC_API_TIMEOUT_MS or try again.')
    }
    throw err as Error
  } finally {
    if (timer) clearTimeout(timer)
  }
}

