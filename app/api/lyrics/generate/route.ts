import { NextResponse } from 'next/server'

const MODEL = process.env.LYRICS_MODEL || 'gemini-2.5-flash'

export async function POST(req: Request) {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    return NextResponse.json({ error: 'Missing GEMINI_API_KEY' }, { status: 500 })
  }

  const body = await req.json().catch(() => ({})) as {
    description?: string
    style?: string
    tags?: string
    language?: string
  }

  const description = body.description?.trim()
  if (!description) {
    return NextResponse.json({ error: 'description_required' }, { status: 400 })
  }

  const style = (body.style || '').trim()
  const tags = (body.tags || '').trim()
  const language = (body.language || '').trim()

  const systemPrompt = `You are a professional African music songwriter in Cameroon in particular.
Write concise, singable song lyrics suitable for AI music generation.
Constraints:
- Output ONLY lyrics, no explanations.
- Use stanza headers like [Verse], [Chorus], [Bridge].
- Keep it 16-24 lines total.
- Keep rhyme and rhythm natural.
- If a language is requested, primarily use it. Otherwise, default to English with optional Pidgin/Afro flavor.
- Avoid explicit content.
`

  // Combine into a single turn to avoid extra reasoning tokens consuming the budget
  const fullPrompt = `${systemPrompt}\n\n---\n\nDescription: ${description}
${style ? `Style: ${style}\n` : ''}${tags ? `Tags: ${tags}\n` : ''}${language ? `Language: ${language}\n` : ''}
Return only the lyrics.`

  async function callOnce(model: string, temperature: number) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`
    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: fullPrompt }] }],
        generationConfig: {
          temperature,
          maxOutputTokens: 512,
          candidateCount: 1,
          responseMimeType: 'text/plain',
          thinkingConfig: {
            thinkingBudget: 0 
        },
        },
      }),
    })
    if (!res.ok) {
      const text = await res.text().catch(() => '')
      return { ok: false as const, error: text }
    }
    const data = await res.json().catch(() => ({} as any))
    const text =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      data?.candidates?.find((c: any) => c?.content?.parts?.[0]?.text)?.content?.parts?.[0]?.text ||
      ''
    return { ok: true as const, text }
  }

  // Try a cascade: configured model, then 1.5-pro, then 1.5-flash, with slightly lower temperature on retries
  const attempts: Array<{ model: string; temperature: number }> = [
    { model: MODEL, temperature: 0.7 },
    { model: 'gemini-1.5-pro', temperature: 0.6 },
    { model: 'gemini-1.5-flash', temperature: 0.6 },
  ]

  for (const attempt of attempts) {
    const result = await callOnce(attempt.model, attempt.temperature)
    if (result.ok && result.text && result.text.trim()) {
      return NextResponse.json({ lyrics: result.text })
    }
  }

  return NextResponse.json({ error: 'no_lyrics' }, { status: 502 })
}
