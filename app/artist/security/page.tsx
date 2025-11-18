'use client'

import { ShieldCheck, Fingerprint } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useMelodyStore } from '@/lib/melody-store'

export default function ArtistSecurityPage() {
  const tracks = useMelodyStore((state) => state.tracks)

  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Ownership</p>
        <h1 className="text-3xl font-semibold">Security center</h1>
        <p className="text-muted-foreground">Fingerprint, notarize, and monitor for unauthorized use.</p>
      </div>

      <Card className="rounded-2xl border border-primary/40 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5" />
            Blockchain-ready
          </CardTitle>
          <CardDescription>Connect Supabase + smart contract later; demo is local.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-wrap items-center gap-4">
          <p className="text-sm text-primary">
            {tracks.filter((track) => track.fingerprinted).length} / {tracks.length} tracks protected
          </p>
          <Button variant="secondary" className="gap-2">
            <Fingerprint className="h-4 w-4" />
            Fingerprint pending tracks
          </Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        {tracks.map((track) => (
          <div
            key={track.id}
            className="flex flex-col gap-3 rounded-2xl border border-border/60 bg-card/60 p-4 md:flex-row md:items-center md:justify-between"
          >
            <div>
              <p className="text-sm font-semibold">{track.title}</p>
              <p className="text-xs text-muted-foreground">
                {track.genre} · {track.mood}
              </p>
            </div>
            <div className="flex items-center gap-3 text-sm">
              <span
                className={`rounded-full px-3 py-1 text-xs ${
                  track.fingerprinted
                    ? 'bg-emerald-500/10 text-emerald-400'
                    : 'bg-amber-500/10 text-amber-400'
                }`}
              >
                {track.fingerprinted ? 'Fingerprinted' : 'Pending fingerprint'}
              </span>
              <Button size="sm" variant="outline">
                {track.fingerprinted ? 'View proof' : 'Generate hash'}
              </Button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

