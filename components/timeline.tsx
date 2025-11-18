'use client'

import React, { useMemo } from 'react'
import type { Track } from './tuneforge-studio'

interface TimelineProps {
  tracks: Track[]
  currentTime: number
  duration: number
  zoom: number
  onSeek: (time: number) => void
}

export function Timeline({
  tracks,
  currentTime,
  duration,
  zoom,
  onSeek,
}: TimelineProps) {
  const pixelsPerSecond = useMemo(() => 80 * zoom, [zoom])
  const totalWidth = useMemo(() => duration * pixelsPerSecond, [duration, pixelsPerSecond])

  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const time = clickX / pixelsPerSecond
    onSeek(Math.max(0, Math.min(duration, time)))
  }

  return (
    <div className="h-full bg-background overflow-x-auto overflow-y-auto">
      <div className="relative" style={{ width: totalWidth + 200 }}>
        {/* Time ruler */}
        <div className="sticky top-0 h-8 bg-secondary border-b border-border flex">
          {Array.from({ length: Math.ceil(duration) + 1 }).map((_, i) => (
            <div
              key={i}
              className="relative flex-shrink-0 text-xs text-muted-foreground"
              style={{ width: pixelsPerSecond }}
            >
              <div className="absolute left-0 top-0 h-2 w-0.5 bg-border" />
              <span className="absolute left-1 top-3 text-xs">{i}s</span>
            </div>
          ))}
        </div>

        {/* Waveform tracks */}
        <div className="relative" onClick={handleTimelineClick}>
          {tracks.map((track) => (
            <div
              key={track.id}
              className="h-20 bg-secondary/50 border-b border-border flex items-center px-2"
              style={{
                opacity: track.muted ? 0.5 : 1,
              }}
            >
              {/* Waveform visualization */}
              <div className="flex items-center gap-1 h-12 w-full">
                {track.waveformData.map((value, i) => (
                  <div
                    key={i}
                    className="waveform-bar flex-1 rounded-sm"
                    style={{
                      height: `${value * 100}%`,
                      opacity: 0.8,
                      backgroundColor: track.color,
                    }}
                  />
                ))}
              </div>
            </div>
          ))}

          {/* Playhead */}
          <div
            className="absolute top-0 w-0.5 h-full bg-primary playhead pointer-events-none"
            style={{
              left: currentTime * pixelsPerSecond + 'px',
              zIndex: 10,
            }}
          />
        </div>
      </div>
    </div>
  )
}
