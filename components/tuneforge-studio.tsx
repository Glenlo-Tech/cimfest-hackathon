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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'

export interface Track {
  id: string
  name: string
  volume: number
  pan: number
  muted: boolean
  solo: boolean
  color: string
  waveformData: number[]
  audioUrl?: string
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
  const [analyzing, setAnalyzing] = useState(false)
  const [analysisProgress, setAnalysisProgress] = useState(0)
  const [suggestions, setSuggestions] = useState<Array<{ id: string; title: string; desc: string; action?: { label: string; tool: string } }>>([])
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const audioElsRef = useRef<Map<string, HTMLAudioElement>>(new Map())
  const [quantizeEnabled, setQuantizeEnabled] = useState(true)
  const [metronomeEnabled, setMetronomeEnabled] = useState(false)
  const lastBeatIndexRef = useRef<number>(-1)

  // Initialize Tone.js
  useEffect(() => {
    Tone.start()
  }, [])

  // Playback loop
  useEffect(() => {
    if (appState.isPlaying) {
      playbackIntervalRef.current = setInterval(() => {
        setAppState((prev) => {
          const nextTime = prev.currentTime + 0.05 >= prev.duration ? 0 : prev.currentTime + 0.05
          // Metronome tick on beat boundary
          if (metronomeEnabled) {
            const beatDur = 60 / prev.tempo
            const idx = Math.floor(nextTime / beatDur)
            if (idx !== lastBeatIndexRef.current) {
              lastBeatIndexRef.current = idx
              try {
                const synth = new Tone.Synth({ oscillator: { type: 'square' }, envelope: { attack: 0.001, decay: 0.05, sustain: 0, release: 0.03 } }).toDestination()
                const isBar = idx % 4 === 0
                synth.triggerAttackRelease(isBar ? 'C6' : 'A5', '16n')
              } catch {}
            }
          }
          return { ...prev, currentTime: nextTime }
        })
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
      // Try to play first available uploaded track; otherwise fallback to tone test
      const playable = appState.tracks.find((t) => t.audioUrl && !t.muted)
      if (playable && playable.audioUrl) {
        let el = audioElsRef.current.get(playable.id)
        if (!el) {
          el = new Audio(playable.audioUrl)
          audioElsRef.current.set(playable.id, el)
        }
        el.currentTime = Math.min(el.duration || appState.duration, appState.currentTime)
        el.volume = Math.max(0, Math.min(1, 1 - Math.abs(playable.volume) / 24))
        el.play().catch(() => {})
      } else {
        playTone()
      }
    } else {
      // Pause any playing audio element
      const playable = appState.tracks.find((t) => t.audioUrl && !t.muted)
      if (playable) {
        const el = audioElsRef.current.get(playable.id)
        el?.pause()
      }
    }
  }, [appState.isPlaying, playTone, appState.tracks, appState.currentTime])

  const handleStop = useCallback(() => {
    setAppState((prev) => ({ ...prev, isPlaying: false, currentTime: 0 }))
    // Stop and reset audio element if exists
    const playable = appState.tracks.find((t) => t.audioUrl)
    if (playable) {
      const el = audioElsRef.current.get(playable.id)
      if (el) {
        el.pause()
        try { el.currentTime = 0 } catch {}
      }
    }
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
        tracks: prev.tracks.map((track) => {
          if (track.id !== trackId) return track
          const next = { ...track, ...updates }
          // If there is an audio element and volume changed, reflect it
          if (typeof updates.volume === 'number' && next.audioUrl) {
            const el = audioElsRef.current.get(trackId)
            if (el) {
              el.volume = Math.max(0, Math.min(1, 1 - Math.abs(next.volume) / 24))
            }
          }
          return next
        }),
      }))
    },
    []
  )

  const handleRemoveTrack = useCallback((trackId: string) => {
    // Stop and dispose audio element
    const el = audioElsRef.current.get(trackId)
    if (el) {
      try { el.pause() } catch {}
      audioElsRef.current.delete(trackId)
    }
    // Revoke object URL if present
    setAppState((prev) => {
      const tr = prev.tracks.find((t) => t.id === trackId)
      if (tr?.audioUrl?.startsWith('blob:')) {
        try { URL.revokeObjectURL(tr.audioUrl) } catch {}
      }
      return {
        ...prev,
        tracks: prev.tracks.filter((track) => track.id !== trackId),
      }
    })
  }, [])

  const handleZoom = useCallback((factor: number) => {
    setAppState((prev) => ({
      ...prev,
      zoom: Math.max(0.5, Math.min(3, prev.zoom * factor)),
    }))
  }, [])

  const handleSeek = useCallback((time: number) => {
    setAppState((prev) => ({ ...prev, currentTime: time }))
    // If audio is playing, seek it as well
    const playable = appState.tracks.find((t) => t.audioUrl && !t.muted)
    if (playable) {
      const el = audioElsRef.current.get(playable.id)
      if (el && !el.paused) {
        try { el.currentTime = time } catch {}
      }
    }
  }, [])

  const handleAITool = useCallback(async (tool: string) => {
    setProcessingAI(tool)
    // Simulate AI processing with visible state changes
    await new Promise((resolve) => setTimeout(resolve, 1200))
    setAppState((prev) => {
      const next = { ...prev }
      if (tool === 'auto-mix') {
        // Balance levels based on simple heuristic
        next.tracks = next.tracks.map((t, idx) => ({
          ...t,
          volume: Math.max(-12, Math.min(0, -3 - idx * 2)),
        }))
      } else if (tool === 'ai-master') {
        // Gentle master: bring up quiet tracks slightly
        next.tracks = next.tracks.map((t) => ({
          ...t,
          volume: Math.min(0, t.volume + 1.5),
        }))
      } else if (tool === 'clean-vocals') {
        // Find a likely vocal track and mark cleaned
        const idx = next.tracks.findIndex((t) => /vocals?/i.test(t.name))
        if (idx >= 0) {
          next.tracks[idx] = {
            ...next.tracks[idx],
            name: next.tracks[idx].name.replace(/\s*\(Cleaned\)$/i, '') + ' (Cleaned)',
          }
        }
      } else if (tool === 'stem-extraction') {
        // Duplicate first track into rough stems for demo
        if (next.tracks.length > 0) {
          const base = next.tracks[0]
          const mk = (suffix: string, hueShift: number) => ({
            ...base,
            id: `${base.id}-${suffix}-${Date.now()}`,
            name: `${base.name} • ${suffix}`,
            color: `hsl(${(Math.random() * 360 + hueShift) % 360}, 70%, 50%)`,
            volume: suffix === 'Vocals' ? -2 : -6,
            waveformData: generateWaveformData(Math.random()),
          })
          next.tracks = [
            base,
            mk('Vocals', 20),
            mk('Drums', 120),
            mk('Instruments', 220),
          ]
        }
      }
      return next
    })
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
            <h1 className="text-xl font-bold text-foreground">Mix Studio</h1>
            <p className="text-xs text-muted-foreground">Professional DAW</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            className="gap-2"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="w-4 h-4" />
            Upload
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={async (e) => {
              const file = e.target.files?.[0]
              if (!file) return
              try {
                // Start mock analysis state
                setAnalyzing(true)
                setAnalysisProgress(0)
                const prog = setInterval(() => {
                  setAnalysisProgress((p) => {
                    if (p >= 95) return p
                    return Math.min(95, p + Math.random() * 12)
                  })
                }, 250)
                const arrayBuffer = await file.arrayBuffer()
                const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)()
                const audioBuf = await audioCtx.decodeAudioData(arrayBuffer)
                // Compute simple peak waveform
                const chData = audioBuf.getChannelData(0)
                const samples = 256
                const block = Math.floor(chData.length / samples) || 1
                const peaks: number[] = []
                for (let i = 0; i < samples; i++) {
                  let sum = 0
                  for (let j = 0; j < block; j++) {
                    const v = chData[i * block + j] || 0
                    sum += Math.abs(v)
                  }
                  peaks.push(Math.min(1, sum / block * 2))
                }
                const url = URL.createObjectURL(file)
                const newTrack: Track = {
                  id: `upload-${Date.now()}`,
                  name: file.name.replace(/\.[^.]+$/, ''),
                  volume: -3,
                  pan: 0,
                  muted: false,
                  solo: false,
                  color: `hsl(${Math.random() * 360}, 70%, 50%)`,
                  waveformData: peaks,
                  audioUrl: url,
                }
                setAppState((prev) => ({
                  ...prev,
                  duration: Math.max(prev.duration, Math.ceil(audioBuf.duration)),
                  tracks: [...prev.tracks, newTrack],
                }))

                // Finish mock analysis and generate suggestions
                setTimeout(() => {
                  setAnalysisProgress(100)
                  clearInterval(prog)
                  const dur = Math.ceil(audioBuf.duration)
                  const sg: Array<{ id: string; title: string; desc: string; action?: { label: string; tool: string } }> = [
                    { id: 'mix', title: 'Balance Mix', desc: 'Levels vary across sections; apply quick auto‑mix to even dynamics.', action: { label: 'Auto‑mix', tool: 'auto-mix' } },
                    { id: 'master', title: 'Light Mastering', desc: 'Overall loudness could be improved by ~1.5dB without clipping.', action: { label: 'AI Master', tool: 'ai-master' } },
                  ]
                  if (dur > 60) sg.push({ id: 'stem', title: 'Extract Stems', desc: 'Split into Vocals/Drums/Instruments for deeper edits.', action: { label: 'Make stems', tool: 'stem-extraction' } })
                  sg.push({ id: 'voc', title: 'Clean Vocals', desc: 'Reduce sibilance and room noise on voice takes.', action: { label: 'Clean vocals', tool: 'clean-vocals' } })
                  setSuggestions(sg)
                  setAnalyzing(false)
                }, 900)
              } catch (err) {
                // noop for demo
              } finally {
                if (fileInputRef.current) fileInputRef.current.value = ''
              }
            }}
          />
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
            <div className="flex items-center gap-4 px-4 py-2 border-b border-border/60 text-xs">
              <div className="flex items-center gap-2">
                <Switch id="quantize" checked={quantizeEnabled} onCheckedChange={setQuantizeEnabled} />
                <Label htmlFor="quantize">Quantize 1/2 beat</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch id="metronome" checked={metronomeEnabled} onCheckedChange={setMetronomeEnabled} />
                <Label htmlFor="metronome">Metronome</Label>
              </div>
            </div>
            <PianoRoll
              selectedNotes={selectedNotes}
              onNoteClick={handleNoteClick}
              currentTime={appState.currentTime}
              quantize={quantizeEnabled}
              quantizeStepSec={0.5}
            />
          </div>
        </div>

        {/* Right Panel - Suggestions + AI Tools */}
        <div className="w-80 min-w-72 max-w-80 border-l border-border bg-card/30 flex flex-col">
          <div className="p-3 border-b border-border/60">
            <h3 className="text-sm font-semibold">Assistant</h3>
          </div>
          <div className="p-3 space-y-3 overflow-auto">
            {analyzing && (
              <Card className="rounded-xl border-border/60">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">Analyzing your audio…</CardTitle>
                  <CardDescription>Detecting levels, clarity and structure.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Progress value={analysisProgress} className="h-2" />
                  <div className="mt-3 space-y-2 animate-pulse">
                    <div className="h-3 w-4/5 rounded bg-muted" />
                    <div className="h-3 w-3/5 rounded bg-muted" />
                  </div>
                </CardContent>
              </Card>
            )}

            {!analyzing && suggestions.length > 0 && (
              <div className="space-y-3">
                {suggestions.map((s) => (
                  <Card key={s.id} className="rounded-xl border-border/60">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm">{s.title}</CardTitle>
                      <CardDescription>{s.desc}</CardDescription>
                    </CardHeader>
                    {s.action && (
                      <CardContent>
                        <Button size="sm" className="w-full" onClick={() => handleAITool(s.action!.tool)}>
                          {s.action.label}
                        </Button>
                      </CardContent>
                    )}
                  </Card>
                ))}
              </div>
            )}
          </div>
          <div className="mt-auto">
            <AIToolsSidebar processingTool={processingAI} onToolClick={handleAITool} />
          </div>
        </div>
      </div>
    </div>
  )
}
