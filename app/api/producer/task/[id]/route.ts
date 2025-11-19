import { NextResponse } from 'next/server'

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> | { id: string } }) {
  const token = process.env.MUSICAPI_TOKEN
  if (!token) {
    return NextResponse.json({ error: 'Server not configured' }, { status: 500 })
  }

  const resolved = 'then' in (ctx.params as any) ? await (ctx.params as Promise<{ id: string }>) : (ctx.params as { id: string })
  const id = resolved.id

  const res = await fetch(`https://api.musicapi.ai/api/v1/producer/task/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return NextResponse.json({ error: 'upstream_error', details: data }, { status: res.status })
  }

  return NextResponse.json(data)
}
