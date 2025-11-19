'use client'

import { useMemo, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectContent, SelectValue, SelectItem } from '@/components/ui/select'
import { CheckCircle2, ArrowLeft, Wallet, Calendar, Sparkles } from 'lucide-react'
import { useMelodyStore } from '@/lib/melody-store'

export default function SupportArtistPage() {
  const { artistId } = useParams<{ artistId: string }>()
  const router = useRouter()
  const tracks = useMelodyStore((s) => s.tracks)

  const artist = useMemo(() => {
    const t = tracks.find((t) => t.artist?.id === artistId)
    return t?.artist || { id: artistId, name: decodeURIComponent(String(artistId)).replace(/-/g, ' '), verified: false }
  }, [artistId, tracks])

  const [mode, setMode] = useState<'tip' | 'book'>('tip')
  const [amount, setAmount] = useState<string>('2000')
  const [network, setNetwork] = useState<'mtn' | 'orange'>('mtn')
  const [phone, setPhone] = useState('')
  const [date, setDate] = useState('')
  const [notes, setNotes] = useState('')
  const [done, setDone] = useState(false)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    setTimeout(() => setDone(true), 800)
  }

  if (done) {
    return (
      <div className="mx-auto max-w-xl p-6 space-y-6">
        <Link href="/explore" className="inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="h-4 w-4" /> Back to Explore</Link>
        <Card className="rounded-2xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-2xl"><CheckCircle2 className="h-6 w-6 text-primary" /> Thank you!</CardTitle>
            <CardDescription>Your {mode === 'tip' ? 'tip' : 'booking request'} has been recorded. The artist will be notified.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">Method: {network === 'mtn' ? 'MTN MoMo' : 'Orange Money'}{mode === 'tip' ? ` · Amount: XAF ${amount}` : ''}</p>
            <Button className="mt-4" asChild><Link href={`/artist/${artist.id}`}>Go to {artist.name}'s page</Link></Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl p-6 space-y-6">
      <Link href="/explore" className="inline-flex items-center gap-2 text-sm text-primary"><ArrowLeft className="h-4 w-4" /> Back to Explore</Link>
      <div className="space-y-1">
        <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground">Support</p>
        <h1 className="text-2xl font-semibold">Support {artist.name}</h1>
        <p className="text-sm text-muted-foreground">Tip via MTN MoMo or Orange Money, or request a booking.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className={`rounded-2xl border-border/50 ${mode==='tip' ? 'ring-1 ring-primary/40' : ''}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Wallet className="h-4 w-4 text-primary" /> Tip</CardTitle>
            <CardDescription>Send a quick appreciation tip.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {['1000','2000','5000','10000'].map(v => (
                <button key={v} type="button" className={`rounded-full border px-3 py-1 text-xs ${amount===v?'border-primary bg-primary/10 text-primary':'border-border hover:border-primary/50'}`} onClick={()=>{ setAmount(v); setMode('tip') }}>{v} XAF</button>
              ))}
            </div>
            <div>
              <Label className="text-sm">Custom amount (XAF)</Label>
              <Input value={amount} onChange={(e)=>{ setAmount(e.target.value); setMode('tip') }} placeholder="2000" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant={network==='mtn'?'default':'outline'} onClick={()=>setNetwork('mtn')}>MTN MoMo</Button>
              <Button variant={network==='orange'?'default':'outline'} onClick={()=>setNetwork('orange')}>Orange Money</Button>
            </div>
            <div>
              <Label className="text-sm">Mobile number</Label>
              <Input value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="67XXXXXXX" />
            </div>
            <Button className="w-full" onClick={submit}>Send Tip</Button>
          </CardContent>
        </Card>

        <Card className={`rounded-2xl border-border/50 ${mode==='book' ? 'ring-1 ring-primary/40' : ''}`}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Calendar className="h-4 w-4 text-primary" /> Book</CardTitle>
            <CardDescription>Request a performance or session.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div>
              <Label className="text-sm">Preferred date</Label>
              <Input type="date" value={date} onChange={(e)=>{ setDate(e.target.value); setMode('book') }} />
            </div>
            <div>
              <Label className="text-sm">Notes</Label>
              <Input value={notes} onChange={(e)=>{ setNotes(e.target.value); setMode('book') }} placeholder="Event details, location, budget" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant={network==='mtn'?'default':'outline'} onClick={()=>setNetwork('mtn')}>MTN MoMo</Button>
              <Button variant={network==='orange'?'default':'outline'} onClick={()=>setNetwork('orange')}>Orange Money</Button>
            </div>
            <div>
              <Label className="text-sm">Mobile number</Label>
              <Input value={phone} onChange={(e)=>setPhone(e.target.value)} placeholder="67XXXXXXX" />
            </div>
            <Button className="w-full" onClick={submit}>Send Booking Request</Button>
          </CardContent>
        </Card>
      </div>

      <div className="text-center text-xs text-muted-foreground">Demo flow only. No real payment is processed.</div>
    </div>
  )
}
