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
  const gridCells = useMemo(() => {
    const grid: string[] = []
    for (let time = 0; time < 30; time += 0.5) {
      for (const note of NOTES) {
        grid.push(`${note}-${time}`)
      }
    }
    return grid
  }, [])

  return (
    <div className="h-full flex bg-card">
      {/* Piano Keys */}
      <div className="w-16 border-r border-border bg-secondary">
        <div className="overflow-y-auto h-full">
          {NOTES.map((note) => (
            <div
              key={note}
              className="h-8 border-b border-border flex items-center justify-end pr-2 text-xs text-muted-foreground font-mono hover:bg-primary/10 cursor-pointer transition-colors"
            >
              {note}
            </div>
          ))}
        </div>
      </div>

      {/* Grid & Notes */}
      <div className="flex-1 overflow-x-auto overflow-y-auto">
        <div className="inline-block min-w-full">
          {NOTES.map((note) => (
            <div key={note} className="flex h-8 border-b border-border/30">
              {Array.from({ length: 60 }).map((_, timeIndex) => {
                const isSelected = selectedNotes.some(
                  (n) =>
                    n.note === note &&
                    Math.floor(n.time * 2) === timeIndex
                )

                return (
                  <div
                    key={`${note}-${timeIndex}`}
                    className={`flex-1 min-w-12 border-r border-border/20 cursor-pointer transition-colors ${
                      timeIndex % 4 === 0
                        ? 'bg-secondary/30'
                        : 'bg-secondary/10'
                    } ${
                      isSelected
                        ? 'bg-primary text-primary-foreground'
                        : 'hover:bg-primary/20'
                    }`}
                    onClick={() =>
                      onNoteClick(note, timeIndex * 0.5)
                    }
                  />
                )
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
