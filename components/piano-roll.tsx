'use client'

import React, { useMemo } from 'react'

const NOTES = [
  'C4', 'C#4', 'D4', 'D#4', 'E4', 'F4', 'F#4', 'G4', 'G#4', 'A4', 'A#4', 'B4',
  'C5', 'C#5', 'D5', 'D#5', 'E5', 'F5', 'F#5', 'G5', 'G#5', 'A5', 'A#5', 'B5',
]

interface PianoRollProps {
  selectedNotes: Array<{ note: string; time: number }>
  onNoteClick: (note: string, time: number) => void
  currentTime: number
}

export function PianoRoll({
  selectedNotes,
  onNoteClick,
  currentTime,
}: PianoRollProps) {
  const cellPx = 32 // pixel width per 1/2 second cell
  const steps = 60 // 30s at 0.5s resolution
  const totalWidth = steps * cellPx
  const isSharp = (n: string) => n.includes('#')
  const isBar = (idx: number) => idx % 8 === 0 // every 4 beats if 0.5s ~ 1 beat at 120bpm

  return (
    <div className="h-full flex bg-card">
      {/* Piano Keys */}
      <div className="w-24 border-r border-border bg-secondary/80">
        <div className="overflow-y-auto h-full">
          {NOTES.map((note) => (
            <div
              key={note}
              className={`relative h-10 border-b border-border flex items-center justify-end pr-3 text-xs font-semibold font-mono ${
                isSharp(note)
                  ? 'bg-foreground text-background'
                  : 'bg-secondary text-foreground'
              }`}
              title={note}
            >
              <span className={`${isSharp(note) ? 'opacity-90' : 'opacity-70'}`}>{note}</span>
              {!isSharp(note) && (
                <span className="absolute left-2 text-[10px] text-muted-foreground/70">
                  {note.replace(/[0-9]/g, '')}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Grid & Notes */}
      <div className="flex-1 overflow-x-auto overflow-y-auto">
        <div className="relative inline-block" style={{ width: totalWidth }}>
          {/* Playhead */}
          <div
            className="absolute top-0 h-full w-0.5 bg-accent z-20 pointer-events-none"
            style={{ left: `${Math.max(0, Math.min(30, currentTime)) / 30 * 100}%` }}
          />

          {/* Rows */}
          {NOTES.map((note, rowIdx) => (
            <div key={note} className="relative h-10 border-b border-border/50">
              <div className="grid" style={{ gridTemplateColumns: `repeat(${steps}, ${cellPx}px)` }}>
                {Array.from({ length: steps }).map((_, timeIndex) => {
                  const isSelected = selectedNotes.some(
                    (n) => n.note === note && Math.floor(n.time * 2) === timeIndex
                  )
                  const bg = isBar(timeIndex)
                    ? 'bg-secondary/40'
                    : timeIndex % 4 === 0
                    ? 'bg-secondary/25'
                    : 'bg-secondary/10'
                  return (
                    <div
                      key={`${note}-${timeIndex}`}
                      className={`relative border-r ${isBar(timeIndex) ? 'border-border' : 'border-border/20'} ${bg} cursor-pointer group`}
                      onClick={() => onNoteClick(note, timeIndex * 0.5)}
                    >
                      {isSelected && (
                        <div className="absolute inset-1 rounded-md bg-primary/90 shadow-lg" />
                      )}
                      {!isSelected && (
                        <div className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity bg-primary" />
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
