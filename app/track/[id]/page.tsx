'use client'

import { useParams } from 'next/navigation'
import { MainNav } from '@/components/layout/main-nav'
import { useMelodyStore } from '@/lib/melody-store'
import { Button } from '@/components/ui/button'

export default function TrackDetailPage() {
  const params = useParams<{ id: string }>()
  const track = useMelodyStore((state) => state.tracks.find((t) => t.id === params?.id))

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <main className="mx-auto max-w-4xl px-6 py-10 space-y-6">
        <div className="rounded-3xl border border-border/60 bg-card/60 p-6">
          <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{track?.genre}</p>
          <h1 className="text-4xl font-semibold">{track?.title}</h1>
          <p className="text-muted-foreground">
            Mood: {track?.mood} · {track?.bpm} BPM · {track?.key}
          </p>
        </div>
        <div className="rounded-2xl border border-border/60 bg-secondary/20 p-6">
          <p className="text-sm font-semibold text-foreground">Preview Player</p>
          <div className="mt-4 h-32 rounded-xl border border-dashed border-border/80 bg-background/80 flex items-center justify-center text-sm text-muted-foreground">
            {track ? 'Audio preview coming soon.' : 'Track not found in local session.'}
          </div>
          <div className="mt-4 flex gap-3">
            <Button variant="secondary" disabled={!track}>
              Tip artist
            </Button>
            <Button variant="outline" disabled={!track}>
              Request booking
            </Button>
          </div>
        </div>
      </main>
    </div>
  )
}

