export async function generateLyrics(input: {
  description: string
  style?: string
  tags?: string
  language?: string
}): Promise<{ lyrics: string }> {
  const res = await fetch('/api/lyrics/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => '')
    throw new Error(`Lyrics generation failed (${res.status}): ${text || res.statusText}`)
  }
  return (await res.json()) as { lyrics: string }
}
