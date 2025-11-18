'use client'

import React from 'react'
import { Volume2, PanelLeft, Trash2, Volume1 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { Track } from './tuneforge-studio'

interface TrackPanelProps {
  track: Track
  onUpdate: (trackId: string, updates: Partial<Track>) => void
  onRemove: (trackId: string) => void
}

export function TrackPanel({ track, onUpdate, onRemove }: TrackPanelProps) {
  return (
    <div className="bg-secondary rounded-md p-3 space-y-3 hover:bg-secondary/80 transition-colors">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 flex-1 min-w-0">
          <div
            className="w-3 h-3 rounded-full flex-shrink-0"
            style={{ backgroundColor: track.color }}
          />
          <h3 className="text-sm font-medium text-foreground truncate">
            {track.name}
          </h3>
        </div>
        <Button
          size="sm"
          variant="ghost"
          className="h-6 w-6 p-0"
          onClick={() => onRemove(track.id)}
        >
          <Trash2 className="w-3 h-3 text-muted-foreground" />
        </Button>
      </div>

      {/* Volume Slider */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground flex items-center gap-1">
            <Volume2 className="w-3 h-3" />
            Volume
          </label>
          <span className="text-xs font-mono text-primary">
            {track.volume.toFixed(1)}dB
          </span>
        </div>
        <input
          type="range"
          min="-24"
          max="6"
          step="0.1"
          value={track.volume}
          onChange={(e) =>
            onUpdate(track.id, { volume: parseFloat(e.target.value) })
          }
          className="w-full h-1 bg-input rounded-full appearance-none cursor-pointer slider-thumb"
        />
      </div>

      {/* Pan Slider */}
      <div className="space-y-1">
        <div className="flex items-center justify-between">
          <label className="text-xs text-muted-foreground flex items-center gap-1">
            <PanelLeft className="w-3 h-3" />
            Pan
          </label>
          <span className="text-xs font-mono text-primary">
            {track.pan > 0 ? 'R' : track.pan < 0 ? 'L' : 'C'} {Math.abs(track.pan).toFixed(0)}
          </span>
        </div>
        <input
          type="range"
          min="-100"
          max="100"
          step="1"
          value={track.pan}
          onChange={(e) =>
            onUpdate(track.id, { pan: parseFloat(e.target.value) })
          }
          className="w-full h-1 bg-input rounded-full appearance-none cursor-pointer slider-thumb"
        />
      </div>

      {/* Mute & Solo Buttons */}
      <div className="flex gap-2">
        <Button
          size="sm"
          variant={track.muted ? 'default' : 'outline'}
          className={`flex-1 h-7 text-xs ${
            track.muted
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted text-muted-foreground hover:bg-input'
          }`}
          onClick={() => onUpdate(track.id, { muted: !track.muted })}
        >
          <Volume1 className="w-3 h-3" />
          Mute
        </Button>
        <Button
          size="sm"
          variant={track.solo ? 'default' : 'outline'}
          className={`flex-1 h-7 text-xs ${
            track.solo
              ? 'bg-accent text-accent-foreground'
              : 'bg-muted text-muted-foreground hover:bg-input'
          }`}
          onClick={() => onUpdate(track.id, { solo: !track.solo })}
        >
          S
        </Button>
      </div>
    </div>
  )
}
