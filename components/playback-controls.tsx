'use client'

import React from 'react'
import { Play, Pause, Square, ZoomIn, ZoomOut, Music } from 'lucide-react'
import { Button } from '@/components/ui/button'

interface PlaybackControlsProps {
  isPlaying: boolean
  currentTime: number
  duration: number
  tempo: number
  onPlayPause: () => void
  onStop: () => void
  onSeek: (time: number) => void
  onZoom: (factor: number) => void
  onTempoChange: (tempo: number) => void
}

export function PlaybackControls({
  isPlaying,
  currentTime,
  duration,
  tempo,
  onPlayPause,
  onStop,
  onSeek,
  onZoom,
  onTempoChange,
}: PlaybackControlsProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = (seconds % 60).toFixed(1)
    return `${mins}:${secs.padStart(4, '0')}`
  }

  return (
    <div className="bg-secondary border-b border-border px-6 py-3 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        {/* Playback Buttons */}
        <Button
          size="sm"
          variant="default"
          className="gap-2"
          onClick={onPlayPause}
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4" />
              Pause
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Play
            </>
          )}
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="gap-2"
          onClick={onStop}
        >
          <Square className="w-4 h-4" />
          Stop
        </Button>

        {/* Time Display */}
        <div className="ml-4 flex items-center gap-2">
          <span className="text-sm font-mono text-primary">
            {formatTime(currentTime)}
          </span>
          <span className="text-xs text-muted-foreground">/</span>
          <span className="text-sm font-mono text-muted-foreground">
            {formatTime(duration)}
          </span>
        </div>

        {/* Progress Slider */}
        <input
          type="range"
          min="0"
          max={duration}
          step="0.1"
          value={currentTime}
          onChange={(e) => onSeek(parseFloat(e.target.value))}
          className="w-32 h-1 bg-input rounded-full appearance-none cursor-pointer slider-thumb"
        />
      </div>

      <div className="flex items-center gap-4">
        {/* Tempo Control */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">BPM</span>
          <input
            type="number"
            min="60"
            max="200"
            value={tempo}
            onChange={(e) => onTempoChange(parseInt(e.target.value))}
            className="w-12 h-8 bg-input border border-border rounded text-sm text-center text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        {/* Zoom Controls */}
        <div className="flex gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-1 h-8 px-2"
            onClick={() => onZoom(0.8)}
          >
            <ZoomOut className="w-4 h-4" />
          </Button>
          <Button
            size="sm"
            variant="outline"
            className="gap-1 h-8 px-2"
            onClick={() => onZoom(1.2)}
          >
            <ZoomIn className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </div>
  )
}
