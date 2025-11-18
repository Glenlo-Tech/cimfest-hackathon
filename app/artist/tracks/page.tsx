'use client'

import Link from 'next/link'
import { Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useMelodyStore } from '@/lib/melody-store'
import { TrackCard } from '@/components/cards/track-card'

export default function ArtistTracksPage() {
  const tracks = useMelodyStore((state) => state.tracks)

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-semibold">My Tracks</h1>
          <p className="text-sm text-muted-foreground">
            Drafts and published releases saved locally for rapid iteration.
          </p>
        </div>
        <Button asChild className="gap-2">
          <Link href="/artist/create/prompt">
            <Plus className="h-4 w-4" />
            New Track
          </Link>
        </Button>
      </div>
      <div className="space-y-4">
        {tracks.map((track) => (
          <TrackCard key={track.id} track={track} />
        ))}
      </div>
    </div>
  )
}

