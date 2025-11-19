'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { motion, useInView } from 'framer-motion'
import { Button } from '@/components/ui/button'
import { Flame, Play } from 'lucide-react'
import { useMelodyStore, type ClipSummary } from '@/lib/melody-store'

function collectClips(): ClipSummary[] {
  try {
    const history = useMelodyStore.getState().promptHistory || []
    const all = history.flatMap((p) => p.clips || [])
    // de-duplicate by clip_id, newest first based on history ordering
    const seen = new Set<string>()
    const dedup: ClipSummary[] = []
    for (const c of all) {
      if (!c?.clip_id || seen.has(c.clip_id)) continue
      seen.add(c.clip_id)
      dedup.push(c)
    }
    return dedup.slice(0, 9)
  } catch {
    return []
  }
}

export default function DiscoverGrid() {
  const ref = useRef<HTMLDivElement | null>(null)
  const isInView = useInView(ref, { margin: '0px 0px -20% 0px', once: true })
  const [ready, setReady] = useState(false)
  const [clips, setClips] = useState<ClipSummary[]>([])

  useEffect(() => {
    if (isInView && !ready) {
      setReady(true)
      setClips(collectClips())
    }
  }, [isInView, ready])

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

  const container = {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { staggerChildren: 0.08 } },
  }
  const card = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  }

  return (
    <motion.div ref={ref} variants={container} initial="hidden" animate={isInView ? 'show' : 'hidden'} className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
      {items.map((clip, i) => (
        <motion.div key={clip.clip_id} variants={card} className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60">
          <div className="relative aspect-square w-full">
            {clip.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={clip.image_url} alt={clip.title || 'Cover'} className="absolute inset-0 h-full w-full object-cover" />
            ) : (
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
            )}
          </div>
          <div className="flex items-center justify-between p-3">
            <div>
              <p className="text-sm font-semibold truncate max-w-[12rem]">{clip.title || `Track #${i + 1}`}</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1"><Flame className="h-3 w-3" /> Trending</p>
            </div>
            <Button size="sm" variant="outline" asChild>
              <a href={clip.audio_url || '#'} target={clip.audio_url ? '_blank' : undefined} rel="noreferrer">
                <Play className="h-4 w-4 mr-1" /> Play
              </a>
            </Button>
          </div>
        </motion.div>
      ))}
    </motion.div>
  )
}
