import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const token = process.env.MUSICAPI_TOKEN
  if (!token) {
    return NextResponse.json({ error: 'Server not configured' }, { status: 500 })
  }

  const raw = (await req.json().catch(() => ({}))) as Record<string, any>

  // Build a clean payload with proper types
  const clean: Record<string, any> = {}
  const copyIfPresent = (key: string, mapper?: (v: any) => any) => {
    if (raw[key] === undefined || raw[key] === null) return
    const v = raw[key]
    if (typeof v === 'string' && v.trim() === '') return
    clean[key] = mapper ? mapper(v) : v
  }

  // Required
  copyIfPresent('task_type', (v) => String(v))

  // mv normalization: accept both 'FUZZ-2.0 Pro' and 'FUZZ2.0 Pro' -> always send hyphenated
  copyIfPresent('mv', (v) => {
    const s = String(v).trim()
    // If missing hyphen after FUZZ, insert it
    const normalized = s.replace(/^FUZZ(?=[0-9])/, 'FUZZ-')
    return normalized
  })

  // Text fields
  copyIfPresent('sound', (v) => String(v))
  copyIfPresent('lyrics', (v) => String(v))
  copyIfPresent('title', (v) => String(v))
  copyIfPresent('cover_url', (v) => String(v))
  copyIfPresent('clip_id', (v) => String(v))

  // Boolean
  copyIfPresent('make_instrumental', (v) => (typeof v === 'boolean' ? v : String(v) === 'true'))

  // Numeric seed only
  if (raw['seed'] !== undefined && raw['seed'] !== null) {
    const s = String(raw['seed']).trim()
    const asNum = Number(s)
    if (!Number.isNaN(asNum)) clean['seed'] = asNum
  }

  // Floats
  const toNum = (v: any) => {
    const n = typeof v === 'number' ? v : parseFloat(String(v))
    return Number.isFinite(n) ? n : undefined
  }
  const floatKeys = ['lyrics_strength', 'sound_strength', 'weirdness', 'cover_strength']
  for (const k of floatKeys) {
    if (raw[k] !== undefined && raw[k] !== null) {
      const n = toNum(raw[k])
      if (n !== undefined) clean[k] = n
    }
  }

  // Integers (seconds)
  if (raw['starts_at'] !== undefined && raw['starts_at'] !== null) {
    const n = Math.max(0, Math.floor(toNum(raw['starts_at']) ?? 0))
    clean['starts_at'] = n
  }
  if (raw['ends_at'] !== undefined && raw['ends_at'] !== null) {
    const n = Math.max(0, Math.floor(toNum(raw['ends_at']) ?? 0))
    clean['ends_at'] = n
  }

  const res = await fetch('https://api.musicapi.ai/api/v1/producer/create', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(clean),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return NextResponse.json({ error: 'upstream_error', details: data, sent: clean }, { status: res.status })
  }

  return NextResponse.json(data)
}
