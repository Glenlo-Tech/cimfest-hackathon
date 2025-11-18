import { NextResponse } from 'next/server'

interface Params { params: { id: string } }

export async function GET(_req: Request, { params }: Params) {
  const token = process.env.MUSICAPI_TOKEN
  if (!token) {
    return NextResponse.json({ error: 'Server not configured' }, { status: 500 })
  }

  const id = params.id
  const res = await fetch(`https://api.musicapi.ai/api/v1/sonic/task/${id}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: '*/*',
    },
  })

  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    return NextResponse.json({ error: 'upstream_error', details: data }, { status: res.status })
  }

  return NextResponse.json(data)
}
