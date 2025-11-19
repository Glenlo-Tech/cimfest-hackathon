'use client'

import Image from 'next/image'
import Link from 'next/link'
import { PlayCircle, PauseCircle, ShieldCheck, Clock, Heart, Share2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { TrackSummary } from '@/lib/melody-store'
import { useEffect, useRef, useState } from 'react'
import { useMelodyStore } from '@/lib/melody-store'

interface TrackCardProps {
  track: TrackSummary
  onPromote?: (trackId: string) => void
  variant?: 'default' | 'compact'
}

function formatDuration(seconds: number | undefined): string {
  if (!seconds) return '0:00'
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}:${secs.toString().padStart(2, '0')}`
}

// Fallback artist for tracks without artist data
const fallbackArtist = {
  id: 'unknown',
  name: 'Unknown Artist',
  avatarUrl: '/covers/default.svg',
  verified: false,
}

export function TrackCard({ track, onPromote, variant = 'default' }: TrackCardProps) {
  const artist = track.artist || fallbackArtist
  const audioRef = useRef<HTMLAudioElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const currentPlayingKey = useMelodyStore((s) => s.currentPlayingKey)
  const setCurrentPlayingKey = useMelodyStore((s) => s.setCurrentPlayingKey)
  const key = `track-${track.id}`

  useEffect(() => {
    if (currentPlayingKey !== key && isPlaying) {
      audioRef.current?.pause()
      setIsPlaying(false)
    }
  }, [currentPlayingKey])

  const togglePlay = async () => {
    if (!track.audioUrl) return
    const el = audioRef.current
    if (!el) return
    if (!isPlaying) {
      try {
        await el.play()
        setCurrentPlayingKey(key)
        setIsPlaying(true)
      } catch {}
    } else {
      el.pause()
      setIsPlaying(false)
      if (currentPlayingKey === key) setCurrentPlayingKey(undefined)
    }
  }

  if (variant === 'compact') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-border/60 bg-card/60 p-3 hover:bg-card/80 transition-colors">
        <div className="relative h-12 w-12 flex-shrink-0 overflow-hidden rounded-lg bg-secondary">
          <Image
            src={track.coverUrl || '/covers/default.svg'}
            alt={track.title}
            fill
            className="object-cover"
          />
          {isPlaying && (
            <div className="absolute inset-0 flex items-end justify-center gap-[2px] pb-1 bg-black/30">
              <span className="w-[2px] h-2 bg-white/80 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-[2px] h-3 bg-white/80 animate-bounce" style={{ animationDelay: '120ms' }} />
              <span className="w-[2px] h-2.5 bg-white/80 animate-bounce" style={{ animationDelay: '240ms' }} />
            </div>
          )}
        </div>
        <div className="flex flex-1 min-w-0 flex-col gap-1">
          <h4 className="text-sm font-semibold truncate inline-flex items-center gap-2">
            {track.title}
            {isPlaying && (
              <span className="inline-flex items-end gap-[2px]" aria-label="Playing" title="Playing">
                <span className="w-[2px] h-2 bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-[2px] h-3 bg-primary animate-bounce" style={{ animationDelay: '120ms' }} />
                <span className="w-[2px] h-2.5 bg-primary animate-bounce" style={{ animationDelay: '240ms' }} />
              </span>
            )}
          </h4>
          {artist && (
            <Link
              href={`/artist/${artist.id}`}
              className="text-xs text-muted-foreground hover:text-primary transition-colors truncate"
            >
              {artist.name}
              {artist.verified && <span className="ml-1 text-primary">✓</span>}
            </Link>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-3 w-3" />
            {formatDuration(track.duration)}
          </span>
        </div>
        <Button size="sm" variant="ghost" className="h-8 w-8 p-0" onClick={togglePlay} disabled={!track.audioUrl} aria-label={isPlaying ? 'Pause' : 'Play'}>
          {isPlaying ? <PauseCircle className="h-4 w-4" /> : <PlayCircle className="h-4 w-4" />}
        </Button>
        <Button asChild size="sm" variant="outline" className="h-8">
          <Link href={`/support/${artist.id}`}>Support</Link>
        </Button>
        <audio ref={audioRef} src={track.audioUrl || ''} onEnded={() => { setIsPlaying(false); if (currentPlayingKey === key) setCurrentPlayingKey(undefined) }} preload="none" />
      </div>
    )
  }

  return (
    <div className="group rounded-2xl border border-border/60 bg-card/60 p-4 hover:border-primary/40 hover:bg-card/80 transition-all">
      <div className="flex items-start gap-4">
        <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-secondary">
          <Image
            src={track.coverUrl || '/covers/default.svg'}
            alt={track.title}
            fill
            className="object-cover"
          />
          <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
            <Button size="sm" variant="secondary" className="h-10 w-10 rounded-full p-0" onClick={togglePlay} disabled={!track.audioUrl} aria-label={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? <PauseCircle className="h-5 w-5" /> : <PlayCircle className="h-5 w-5" />}
            </Button>
          </div>
          {isPlaying && (
            <div className="pointer-events-none absolute inset-x-1 bottom-1 flex items-end justify-center gap-[2px]">
              <span className="w-[2px] h-2 bg-white/80 animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-[2px] h-3 bg-white/80 animate-bounce" style={{ animationDelay: '120ms' }} />
              <span className="w-[2px] h-2.5 bg-white/80 animate-bounce" style={{ animationDelay: '240ms' }} />
            </div>
          )}
        </div>
        <div className="flex flex-1 min-w-0 flex-col gap-2">
          <div>
            <h4 className="text-lg font-semibold mb-1 inline-flex items-center gap-2">
              {track.title}
              {isPlaying && (
                <span className="inline-flex items-end gap-[2px]" aria-label="Playing" title="Playing">
                  <span className="w-[2px] h-2 bg-primary animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-[2px] h-3 bg-primary animate-bounce" style={{ animationDelay: '120ms' }} />
                  <span className="w-[2px] h-2.5 bg-primary animate-bounce" style={{ animationDelay: '240ms' }} />
                </span>
              )}
            </h4>
            {artist && (
              <Link
                href={`/artist/${artist.id}`}
                className="text-sm text-muted-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
              >
                {artist.name}
                {artist.verified && <span className="text-primary">✓</span>}
              </Link>
            )}
            {track.description && (
              <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{track.description}</p>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            {track.genre && <span>{track.genre}</span>}
            {track.genre && track.mood && <span>·</span>}
            {track.mood && <span>{track.mood}</span>}
            {track.mood && track.bpm && <span>·</span>}
            {track.bpm && <span>{track.bpm} BPM</span>}
            {track.bpm && track.duration && <span>·</span>}
            {track.duration && (
              <span className="flex items-center gap-1">
                <Clock className="h-3 w-3" />
                {formatDuration(track.duration)}
              </span>
            )}
          </div>
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <span className="text-muted-foreground">{(track.plays || 0).toLocaleString()} plays</span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Heart className="h-3 w-3" />
              {(track.likes || 0).toLocaleString()}
            </span>
            <span className="flex items-center gap-1 text-muted-foreground">
              <Share2 className="h-3 w-3" />
              {track.shares || 0}
            </span>
            {track.fingerprinted && (
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2 py-0.5 text-primary">
                <ShieldCheck className="h-3 w-3" /> Protected
              </span>
            )}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2">
          <Button asChild size="sm" variant="outline">
            <Link href={`/support/${artist.id}`}>Support</Link>
          </Button>
          <audio ref={audioRef} src={track.audioUrl || ''} onEnded={() => { setIsPlaying(false); if (currentPlayingKey === key) setCurrentPlayingKey(undefined) }} preload="none" />
        </div>
      </div>
    </div>
  )
}
