'use client'

import Image from 'next/image'
import { PlayCircle, ShieldCheck, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { TrackSummary } from '@/lib/melody-store'

interface TrackCardProps {
  track: TrackSummary
  onPromote?: (trackId: string) => void
}

export function TrackCard({ track, onPromote }: TrackCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border/60 bg-card/60 p-4">
      <div className="relative h-16 w-16 overflow-hidden rounded-xl bg-secondary">
        <Image
          src={track.coverUrl || '/covers/default.svg'}
          alt={track.title}
          fill
          className="object-cover"
        />
      </div>
      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>{track.genre}</span>·<span>{track.mood}</span>·<span>{track.bpm} BPM</span>
        </div>
        <h4 className="text-lg font-semibold">{track.title}</h4>
        <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
          <span>{track.key}</span>
          <span>{track.plays.toLocaleString()} plays</span>
          <span>{track.likes.toLocaleString()} likes</span>
          {track.fingerprinted && (
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-primary">
              <ShieldCheck className="h-3 w-3" /> Protected
            </span>
          )}
        </div>
      </div>
      <div className="flex flex-col gap-2">
        <Button size="sm" variant="secondary" className="gap-2">
          <PlayCircle className="h-4 w-4" />
          Play
        </Button>
        {onPromote && (
          <Button size="sm" variant="outline" className="gap-2" onClick={() => onPromote(track.id)}>
            <Sparkles className="h-4 w-4" />
            Promote
          </Button>
        )}
      </div>
    </div>
  )
}

