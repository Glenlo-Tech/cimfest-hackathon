import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  const token = process.env.MUSICAPI_TOKEN
  if (!token) {
    return NextResponse.json({ error: 'Server not configured' }, { status: 500 })
  }

  const payload = await req.json().catch(() => ({}))

  const res = await fetch('https://api.musicapi.ai/api/v1/producer/create', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return NextResponse.json({ error: 'upstream_error', details: data }, { status: res.status })
  }

  return NextResponse.json(data)
}
