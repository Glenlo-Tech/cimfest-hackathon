'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Flame, Play, Pause } from 'lucide-react'
import { useMelodyStore, type ClipSummary } from '@/lib/melody-store'
import { DISCOVER_ITEMS, getDiscoverItemsShuffled } from '@/components/landing/discover-data'

function collectClipsFromHistory(history: any[]): ClipSummary[] {
  const all = (history || []).flatMap((p) => p?.clips || []) as ClipSummary[]
  const seen = new Set<string>()
  const dedup: ClipSummary[] = []
  for (const c of all) {
    if (!c?.clip_id || seen.has(c.clip_id)) continue
    seen.add(c.clip_id)
    dedup.push(c)
  }
  return dedup.slice(0, 9)
}

export default function DiscoverGrid() {
  const ref = useRef<HTMLDivElement | null>(null)
  const isInView = useInView(ref, { margin: '0px 0px -20% 0px', once: true })
  const [ready, setReady] = useState(false)
  const [clips, setClips] = useState<ClipSummary[]>([])
  const promptHistory = useMelodyStore((s) => s.promptHistory)
  const [playingId, setPlayingId] = useState<string | null>(null)

  useEffect(() => {
    if (!isInView) return
    setReady(true)
    if (DISCOVER_ITEMS.length > 0) {
      setClips(getDiscoverItemsShuffled() as any)
    } else {
      setClips(collectClipsFromHistory(promptHistory))
    }
  }, [isInView, promptHistory])

  const items = useMemo(() => {
    if (clips.length > 0) return clips
    // fallback placeholders
    return Array.from({ length: 6 }).map((_, i) => ({
      clip_id: `demo-${i}`,
      title: `Track #${i + 1}`,
      image_url: undefined,
      audio_url: undefined,
    }))
  }, [clips])

  const cardInitial = { opacity: 0, y: 20 }
  const cardWhileInView = { opacity: 1, y: 0 }

  return (
    <div ref={ref} className="grid grid-cols-2 gap-3 md:grid-cols-3">
      {items.map((clip, i) => (
        <motion.div
          key={clip.clip_id}
          initial={cardInitial}
          whileInView={cardWhileInView}
          viewport={{ once: true, margin: '-10% 0px' }}
          className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60"
        >
          <div className="relative aspect-square w-full">
            {clip.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={clip.image_url} alt={clip.title || 'Cover'} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/5 via-background to-accent/5">
                <div className={`flex items-end gap-[3px] ${playingId === clip.clip_id ? '' : 'opacity-80'}`}>
                  {Array.from({ length: 16 }).map((_, b) => (
                    <span
                      key={b}
                      className={`w-[3px] rounded-sm bg-primary/80 ${
                        playingId === clip.clip_id
                          ? 'animate-[bounce_900ms_ease-in-out_infinite]'
                          : 'animate-pulse'
                      }`}
                      style={{
                        height: `${6 + ((b * 7) % 22)}px`,
                        animationDelay: playingId === clip.clip_id ? `${(b % 8) * 60}ms` : undefined,
                      }}
                    />
                  ))}
                </div>
              </div>
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent" />
          </div>
          <div className="flex items-center justify-between p-3">
            <div>
              <p className="text-sm font-semibold truncate max-w-[12rem]">{clip.title || `Track #${i + 1}`}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Flame className="h-3 w-3" /> Trending</p>
            </div>
            <Button
              size="sm"
              variant="outline"
              disabled={!clip.audio_url}
              className="gap-1"
              onClick={() => {
                const id = `disc-audio-${clip.clip_id}`
                const el = document.getElementById(id) as HTMLAudioElement | null
                if (!el) return
                if (playingId && playingId !== clip.clip_id) {
                  const other = document.getElementById(`disc-audio-${playingId}`) as HTMLAudioElement | null
                  other?.pause()
                }
                if (el.paused) {
                  el.play()
                  setPlayingId(clip.clip_id)
                } else {
                  el.pause()
                  setPlayingId(null)
                }
              }}
            >
              {playingId === clip.clip_id ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {playingId === clip.clip_id ? 'Pause' : 'Play'}
            </Button>
          </div>
          <audio
            id={`disc-audio-${clip.clip_id}`}
            src={clip.audio_url || ''}
            preload="none"
            onEnded={() => {
              // auto-advance to next playable item
              const idx = items.findIndex((c) => c.clip_id === clip.clip_id)
              for (let n = idx + 1; n < items.length; n++) {
                const next = items[n]
                if (next?.audio_url) {
                  const nextEl = document.getElementById(`disc-audio-${next.clip_id}`) as HTMLAudioElement | null
                  if (nextEl) {
                    nextEl.play().catch(() => {})
                    setPlayingId(next.clip_id)
                  }
                  break
                }
              }
              if (playingId === clip.clip_id) setPlayingId(null)
            }}
          />
        </motion.div>
      ))}
    </div>
  )
}
