'use client'

import { useState } from 'react'
import { MainNav } from '@/components/layout/main-nav'
import { useMelodyStore } from '@/lib/melody-store'
import { TrackCard } from '@/components/cards/track-card'

const moods = ['Energetic', 'Dreamy', 'Chill']

export default function ExplorePage() {
  const tracks = useMelodyStore((state) => state.tracks)
  const [activeMood, setActiveMood] = useState<string | null>(null)

  const filtered = activeMood ? tracks.filter((track) => track.mood === activeMood) : tracks

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        <header className="space-y-3">
          <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Discovery</p>
          <h1 className="text-4xl font-semibold">Explore Melody Matrix</h1>
          <p className="text-muted-foreground max-w-2xl">
            Smart playlists and recommendations curated from AI analysis. Filters are local mocks for now but mirror
            the final UX.
          </p>
        </header>

        <div className="flex flex-wrap gap-3">
          {moods.map((mood) => (
            <button
              key={mood}
              className={`rounded-full border px-4 py-2 text-sm ${
                activeMood === mood ? 'border-primary bg-primary/10 text-primary' : 'border-border'
              }`}
              onClick={() => setActiveMood(activeMood === mood ? null : mood)}
            >
              {mood}
            </button>
          ))}
        </div>

        <section className="grid gap-4 md:grid-cols-2">
          {filtered.map((track) => (
            <TrackCard key={track.id} track={track} />
          ))}
        </section>
      </main>
    </div>
  )
}

