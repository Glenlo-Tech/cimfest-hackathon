'use client'

import React, { useState, useCallback, useEffect, useRef } from 'react'
import * as Tone from 'tone'
import { TrackPanel } from './track-panel'
import { Timeline } from './timeline'
import { PianoRoll } from './piano-roll'
import { AIToolsSidebar } from './ai-tools-sidebar'
import { PlaybackControls } from './playback-controls'
import { Button } from '@/components/ui/button'
import { Plus, Upload, Music } from 'lucide-react'

export interface Track {
  id: string
  name: string
  volume: number
  pan: number
  muted: boolean
  solo: boolean
  color: string
  waveformData: number[]
}

export interface AppState {
  tracks: Track[]
  isPlaying: boolean
  currentTime: number
  tempo: number
  duration: number
  zoom: number
}

const defaultTracks: Track[] = [
  {
    id: 'drums',
    name: 'Drums',
    volume: -6,
    pan: 0,
    muted: false,
    solo: false,
    color: '#6366f1',
    waveformData: generateWaveformData(),
  },
  {
    id: 'bass',
    name: 'Bass',
    volume: -3,
    pan: 0,
    muted: false,
    solo: false,
    color: '#8b5cf6',
    waveformData: generateWaveformData(0.6),
  },
  {
    id: 'vocals',
    name: 'Vocals',
    volume: 0,
    pan: 0,
    muted: false,
    solo: false,
    color: '#ec4899',
    waveformData: generateWaveformData(0.8),
  },
]

function generateWaveformData(seed = 0.5): number[] {
  const data: number[] = []
  for (let i = 0; i < 256; i++) {
    const value = Math.sin(i * 0.1 + seed) * Math.cos(i * 0.05) * seed
    data.push(Math.abs(value) * 0.7 + Math.random() * 0.3)
  }
  return data
}

export function TuneForgeStudio() {
  const [appState, setAppState] = useState<AppState>({
    tracks: defaultTracks,
    isPlaying: false,
    currentTime: 0,
    tempo: 120,
    duration: 30,
    zoom: 1,
  })

  const [selectedNotes, setSelectedNotes] = useState<Array<{ note: string; time: number }>>([])
  const [processingAI, setProcessingAI] = useState<string | null>(null)
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null)

  // Initialize Tone.js
  useEffect(() => {
    Tone.start()
  }, [])

  // Playback loop
  useEffect(() => {
    if (appState.isPlaying) {
      playbackIntervalRef.current = setInterval(() => {
        setAppState((prev) => ({
          ...prev,
          currentTime:
            prev.currentTime + 0.05 >= prev.duration ? 0 : prev.currentTime + 0.05,
        }))
      }, 50)
    } else {
      if (playbackIntervalRef.current) clearInterval(playbackIntervalRef.current)
    }

    return () => {
      if (playbackIntervalRef.current) clearInterval(playbackIntervalRef.current)
    }
  }, [appState.isPlaying, appState.duration])

  const playTone = useCallback(() => {
    const synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.1, sustain: 0.3, release: 1 },
    }).toDestination()

    const notes = ['C4', 'E4', 'G4', 'C5']
    notes.forEach((note, index) => {
      synth.triggerAttackRelease(note, '8n', `+${index * 0.1}`)
    })
  }, [])

  const handlePlayPause = useCallback(() => {
    setAppState((prev) => ({ ...prev, isPlaying: !prev.isPlaying }))
    if (!appState.isPlaying) {
      playTone()
    }
  }, [appState.isPlaying, playTone])

  const handleStop = useCallback(() => {
    setAppState((prev) => ({ ...prev, isPlaying: false, currentTime: 0 }))
  }, [])

  const handleAddTrack = useCallback(() => {
    const newTrack: Track = {
      id: `track-${Date.now()}`,
      name: `Track ${appState.tracks.length + 1}`,
      volume: -3,
      pan: 0,
      muted: false,
      solo: false,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`,
      waveformData: generateWaveformData(Math.random()),
    }
    setAppState((prev) => ({ ...prev, tracks: [...prev.tracks, newTrack] }))
  }, [appState.tracks.length])

  const handleUpdateTrack = useCallback(
    (trackId: string, updates: Partial<Track>) => {
      setAppState((prev) => ({
        ...prev,
        tracks: prev.tracks.map((track) =>
          track.id === trackId ? { ...track, ...updates } : track
        ),
      }))
    },
    []
  )

  const handleRemoveTrack = useCallback((trackId: string) => {
    setAppState((prev) => ({
      ...prev,
      tracks: prev.tracks.filter((track) => track.id !== trackId),
    }))
  }, [])

  const handleZoom = useCallback((factor: number) => {
    setAppState((prev) => ({
      ...prev,
      zoom: Math.max(0.5, Math.min(3, prev.zoom * factor)),
    }))
  }, [])

  const handleSeek = useCallback((time: number) => {
    setAppState((prev) => ({ ...prev, currentTime: time }))
  }, [])

  const handleAITool = useCallback(async (tool: string) => {
    setProcessingAI(tool)
    // Simulate AI processing
    await new Promise((resolve) => setTimeout(resolve, 2000))
    setProcessingAI(null)
  }, [])

  const playNoteSound = useCallback((note: string) => {
    const synth = new Tone.PolySynth(Tone.Synth, {
      oscillator: { type: 'triangle' },
      envelope: { attack: 0.005, decay: 0.2, sustain: 0.1, release: 0.5 },
    }).toDestination()
    synth.triggerAttackRelease(note, '8n')
  }, [])

  const handleNoteClick = useCallback((note: string, time: number) => {
    setSelectedNotes((prev) => [...prev, { note, time }])
    playNoteSound(note)
  }, [playNoteSound])

  return (
    <div className="flex h-full min-h-[calc(100vh-64px)] w-full flex-col bg-background text-foreground overflow-hidden">
      {/* Header */}
      <header className="bg-secondary border-b border-border px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center">
            <Music className="w-6 h-6 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">TuneForge Studio</h1>
            <p className="text-xs text-muted-foreground">Professional DAW</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => {
              /* File upload logic */
            }}
          >
            <Upload className="w-4 h-4" />
            Upload
          </Button>
        </div>
      </header>

      {/* Main Layout */}
      <div className="flex flex-1 min-h-0">
        {/* Left Panel - Tracks */}
        <div className="w-64 bg-card border-r border-border overflow-y-auto">
          <div className="p-4 border-b border-border space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Tracks</h2>
            <Button
              size="sm"
              className="w-full gap-2"
              onClick={handleAddTrack}
            >
              <Plus className="w-4 h-4" />
              Add Track
            </Button>
          </div>
          <div className="p-2 space-y-2">
            {appState.tracks.map((track) => (
              <TrackPanel
                key={track.id}
                track={track}
                onUpdate={handleUpdateTrack}
                onRemove={handleRemoveTrack}
              />
            ))}
          </div>
        </div>

        {/* Center Panel - Timeline & Main Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Playback Controls */}
          <PlaybackControls
            isPlaying={appState.isPlaying}
            currentTime={appState.currentTime}
            duration={appState.duration}
            tempo={appState.tempo}
            onPlayPause={handlePlayPause}
            onStop={handleStop}
            onSeek={handleSeek}
            onZoom={handleZoom}
            onTempoChange={(tempo) =>
              setAppState((prev) => ({ ...prev, tempo }))
            }
          />

          {/* Timeline & Waveform */}
          <div className="flex-1 overflow-hidden">
            <Timeline
              tracks={appState.tracks}
              currentTime={appState.currentTime}
              duration={appState.duration}
              zoom={appState.zoom}
              onSeek={handleSeek}
            />
          </div>

          {/* Piano Roll */}
          <div className="h-48 bg-card border-t border-border overflow-hidden">
            <PianoRoll
              selectedNotes={selectedNotes}
              onNoteClick={handleNoteClick}
              currentTime={appState.currentTime}
            />
          </div>
        </div>

        {/* Right Panel - AI Tools */}
        <AIToolsSidebar
          processingTool={processingAI}
          onToolClick={handleAITool}
        />
      </div>
    </div>
  )
}
