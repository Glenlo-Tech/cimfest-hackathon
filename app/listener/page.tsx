'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { Heart } from 'lucide-react'
import { MainNav } from '@/components/layout/main-nav'
import { useMelodyStore } from '@/lib/melody-store'
import { Button } from '@/components/ui/button'
import { TrackCard } from '@/components/cards/track-card'

export default function ListenerPage() {
  const tracks = useMelodyStore((state) => state.tracks)

  const feed = useMemo(() => {
    const published = tracks.filter((track) => track.status === 'published')
    const highlighted = published.filter((track) => track.recommended)
    const remainder = published.filter((track) => !track.recommended)
    return [...highlighted, ...remainder]
  }, [tracks])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <main className="mx-auto max-w-5xl px-6 py-10 space-y-10">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Listener mode</p>
          <h1 className="text-4xl font-semibold">Discover rising artists</h1>
          <p className="text-muted-foreground max-w-2xl">
            Personalized feed based on moods and engagement metrics. Follow artists, leave tips, and book them
            directly once the backend is wired in.
          </p>
          <Button asChild variant="secondary" className="gap-2">
            <Link href="/explore">
              Browse all music
              <Heart className="h-4 w-4" />
            </Link>
          </Button>
        </header>

        <section className="space-y-4">
          {feed.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </section>
      </main>
    </div>
  )
}

