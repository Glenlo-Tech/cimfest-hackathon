'use client'

import React from 'react'
import { useEffect, useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectContent, SelectValue, SelectItem } from '@/components/ui/select'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Skeleton } from '@/components/ui/skeleton'
import { Play, Pause, Download as DownloadIcon, Music3, Loader2 } from 'lucide-react'
import { createProducerTask, pollProducerTask, type ProducerClip, type ProducerTaskType } from '@/lib/producer'
import { useMelodyStore } from '@/lib/melody-store'
import type { ClipSummary } from '@/lib/melody-store'

export default function ProducerPage() {
  const [taskType, setTaskType] = useState<ProducerTaskType>('create_music')
  const [sound, setSound] = useState('upbeat afro-fusion with talking drums, warm bass, bright guitar licks')
  const [lyrics, setLyrics] = useState('')
  const [title, setTitle] = useState('New Track')
  const [mv, setMv] = useState('FUZZ-2.0 Pro')
  const [makeInstrumental, setMakeInstrumental] = useState(false)
  const [seed, setSeed] = useState('')
  const [lyricsStrength, setLyricsStrength] = useState(0.5)
  const [soundStrength, setSoundStrength] = useState(0.5)
  const [weirdness, setWeirdness] = useState(0.5)
  const [clipId, setClipId] = useState('')
  const [startsAt, setStartsAt] = useState<number | ''>('')
  const [endsAt, setEndsAt] = useState<number | ''>('')
  const [coverStrength, setCoverStrength] = useState(0.8)
  const [tags, setTags] = useState('')

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [clips, setClips] = useState<ProducerClip[]>([])
  const [playingKey, setPlayingKey] = useState<string | null>(null)
  const addPromptRequest = useMelodyStore((s) => s.addPromptRequest)
  const updatePromptStatus = useMelodyStore((s) => s.updatePromptStatus)
  const archivePrompt = useMelodyStore((s) => s.archivePrompt)
  const removePrompt = useMelodyStore((s) => s.removePrompt)
  const promptHistory = useMelodyStore((s) => s.promptHistory)
  const [currentRequestId, setCurrentRequestId] = useState<string | null>(null)

  const requiresClip = ['extend_music', 'cover_music', 'replace_music', 'swap_music_vocals', 'swap_music_sound', 'music_variation'].includes(taskType)
  const showStartsEnds = taskType === 'replace_music'
  const showCoverStrength = ['cover_music', 'swap_music_vocals', 'swap_music_sound'].includes(taskType)

  useEffect(() => {
    if (!requiresClip) {
      setClipId('')
      setStartsAt('')
      setEndsAt('')
    }
  }, [requiresClip])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setIsSubmitting(true)
    setError(null)
    setClips([])
    try {
      const request = addPromptRequest({
        prompt: (lyrics || sound || title || 'Producer Task').slice(0, 200),
        style: mv,
        tempo: 108,
        duration: 30,
      })
      setCurrentRequestId(request.id)
      const payload: any = {
        task_type: taskType,
        mv,
        title,
        make_instrumental: makeInstrumental,
        sound: sound || undefined,
        lyrics: lyrics || undefined,
        seed: seed || undefined,
        lyrics_strength: lyricsStrength,
        sound_strength: soundStrength,
        weirdness,
      }
      if (requiresClip) payload.clip_id = clipId
      if (showStartsEnds) {
        if (startsAt !== '') payload.starts_at = Number(startsAt)
        if (endsAt !== '') payload.ends_at = Number(endsAt)
      }
      if (showCoverStrength) payload.cover_strength = coverStrength

      const { task_id } = await createProducerTask(payload)
      const result = await pollProducerTask(task_id, { intervalMs: 7000, maxAttempts: 24 })
      if (!result || result.length === 0) {
        throw new Error('Task still processing or no result yet, please try again shortly.')
      }
      setClips(result)

      // Persist to melody-store like prompt page
      const normalized: ClipSummary[] = result.map((c) => ({
        clip_id: c.clip_id,
        audio_url: c.audio_url,
        image_url: c.image_url,
        title: c.title,
      }))
      const firstAudio = normalized[0]?.audio_url
      const firstImage = normalized.find((c) => c.image_url)?.image_url
      if (request.id) {
        updatePromptStatus(request.id, 'ready', firstAudio, firstImage, lyrics || undefined, normalized)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create task')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* Sticky mobile subheader */}
      <div className="md:hidden sticky -top-px z-10 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Create</p>
            <h2 className="text-base font-semibold">Producer Lab</h2>
          </div>
          <span className="text-[10px] rounded-full border px-2 py-1 text-muted-foreground">Cameroon</span>
        </div>
      </div>
      <Card className="rounded-2xl border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Music3 className="h-6 w-6 text-primary" /> Producer
          </CardTitle>
          <CardDescription>Advanced, fast generation using FUZZ models. Default model: FUZZ-2.0 Pro.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Task Type</Label>
                <Select value={taskType} onValueChange={(v) => setTaskType(v as ProducerTaskType)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="create_music">create_music</SelectItem>
                    <SelectItem value="extend_music">extend_music</SelectItem>
                    <SelectItem value="cover_music">cover_music</SelectItem>
                    <SelectItem value="replace_music">replace_music</SelectItem>
                    <SelectItem value="swap_music_vocals">swap_music_vocals</SelectItem>
                    <SelectItem value="swap_music_sound">swap_music_sound</SelectItem>
                    <SelectItem value="music_variation">music_variation</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Model (mv)</Label>
                <Select value={mv} onValueChange={(v) => setMv(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="FUZZ-2.0 Pro">FUZZ-2.0 Pro</SelectItem>
                    <SelectItem value="FUZZ-2.0">FUZZ-2.0</SelectItem>
                    <SelectItem value="FUZZ-2.0 Raw">FUZZ-2.0 Raw</SelectItem>
                    <SelectItem value="FUZZ-1.1 Pro">FUZZ-1.1 Pro</SelectItem>
                    <SelectItem value="FUZZ-1.1">FUZZ-1.1</SelectItem>
                    <SelectItem value="FUZZ-1.0 Pro">FUZZ-1.0 Pro</SelectItem>
                    <SelectItem value="FUZZ-1.0">FUZZ-1.0</SelectItem>
                    <SelectItem value="FUZZ-0.8">FUZZ-0.8</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-3">
                <Switch id="instrumental" checked={makeInstrumental} onCheckedChange={setMakeInstrumental} />
                <Label htmlFor="instrumental" className="text-sm text-foreground">Make instrumental</Label>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-foreground">Sound (description)</Label>
              <Textarea rows={3} value={sound} onChange={(e) => setSound(e.target.value)} placeholder="Detailed sound/style description" />
              {/* Cameroon style presets (UI helper only) */}
              <div className="flex flex-wrap gap-2 pt-1">
                {['Makossa','Bikutsi','Mboko'].map((s) => (
                  <button
                    type="button"
                    key={s}
                    className="rounded-full border px-3 py-1 text-xs border-border hover:border-primary/50"
                    onClick={() => {
                      if (!sound.toLowerCase().includes(s.toLowerCase())) {
                        setSound((t) => (t ? `${t}, ${s.toLowerCase()}` : s.toLowerCase()))
                      }
                      if (!title.toLowerCase().includes(s.toLowerCase())) {
                        setTitle((t) => (t ? t : `${s} Idea`))
                      }
                    }}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm text-foreground">Lyrics</Label>
              <Textarea rows={6} value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder="[Verse]\n...\n[Chorus]\n..." />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Title</Label>
                <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Track title" />
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Seed (optional)</Label>
                <Input value={seed} onChange={(e) => setSeed(e.target.value)} placeholder="e.g. demo-seed-1" />
              </div>
              {requiresClip && (
                <div className="space-y-2">
                  <Label className="text-sm text-foreground">Parent Clip ID</Label>
                  <Input value={clipId} onChange={(e) => setClipId(e.target.value)} placeholder="clip_id from previous task" />
                </div>
              )}
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Tags (optional)</Label>
                <Input value={tags} onChange={(e) => setTags(e.target.value)} placeholder="makossa, bikutsi, mboko" />
                <div className="flex flex-wrap gap-2 pt-1">
                  {['Makossa','Bikutsi','Mboko'].map((s) => (
                    <button
                      type="button"
                      key={s}
                      className="rounded-full border px-3 py-1 text-xs border-border hover:border-primary/50"
                      onClick={() => {
                        if (!tags.toLowerCase().includes(s.toLowerCase())) {
                          setTags((t) => (t ? `${t}, ${s.toLowerCase()}` : s.toLowerCase()))
                        }
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-sm">Lyrics Strength ({lyricsStrength.toFixed(2)})</Label>
                <Slider value={[lyricsStrength]} min={0} max={1} step={0.05} onValueChange={(v) => setLyricsStrength(v[0] ?? 0.5)} />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Sound Strength ({soundStrength.toFixed(2)})</Label>
                <Slider value={[soundStrength]} min={0.2} max={1} step={0.05} onValueChange={(v) => setSoundStrength(v[0] ?? 0.5)} />
              </div>
              <div className="space-y-2">
                <Label className="text-sm">Weirdness ({weirdness.toFixed(2)})</Label>
                <Slider value={[weirdness]} min={0} max={1} step={0.05} onValueChange={(v) => setWeirdness(v[0] ?? 0.5)} />
              </div>
            </div>

            {showStartsEnds && (
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <Label className="text-sm text-foreground">Starts At (s)</Label>
                  <Input type="number" value={startsAt} onChange={(e) => setStartsAt(e.target.value === '' ? '' : Number(e.target.value))} placeholder="e.g. 30" />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm text-foreground">Ends At (s)</Label>
                  <Input type="number" value={endsAt} onChange={(e) => setEndsAt(e.target.value === '' ? '' : Number(e.target.value))} placeholder="e.g. 60" />
                </div>
              </div>
            )}

            {showCoverStrength && (
              <div className="space-y-2">
                <Label className="text-sm">Cover Strength ({coverStrength.toFixed(2)})</Label>
                <Slider value={[coverStrength]} min={0.2} max={1} step={0.05} onValueChange={(v) => setCoverStrength(v[0] ?? 0.8)} />
              </div>
            )}

            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">{error}</div>
            )}

            <Button type="submit" disabled={isSubmitting} className="gap-2 cursor-pointer ">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isSubmitting ? 'Producing…' : 'Produce Music'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isSubmitting && clips.length === 0 && (
        <Card className="rounded-2xl border-border/50">
          <CardHeader>
            <CardTitle className="text-xl">Processing…</CardTitle>
            <CardDescription>Producing your track. This usually takes under 2–3 minutes.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 sm:grid-cols-2">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="overflow-hidden rounded-2xl border border-border/60 bg-card/60">
                  <div className="relative aspect-square w-full">
                    <Skeleton className="absolute inset-0 h-full w-full animate-pulse" />
                  </div>
                  <div className="flex items-center justify-between gap-3 p-3">
                    <div className="min-w-0 flex-1">
                      <Skeleton className="mb-2 h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                    </div>
                    <Skeleton className="h-8 w-8 rounded-md" />
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {clips.length > 0 && (
        <Card className="rounded-2xl border-border/50">
          <CardHeader>
            <CardTitle className="text-xl">Results</CardTitle>
            <CardDescription>Click the cover to play/pause. Download available per clip.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentRequestId && (
              <div className="flex items-center justify-end gap-2">
                {(() => {
                  const item = promptHistory.find((p) => p.id === currentRequestId)
                  const archived = item?.archived ?? false
                  return (
                    <>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => archivePrompt(currentRequestId, !archived)}
                      >
                        {archived ? 'Unarchive' : 'Archive'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (confirm('Delete this generation? This cannot be undone.')) removePrompt(currentRequestId)
                        }}
                      >
                        Delete
                      </Button>
                    </>
                  )
                })()}
              </div>
            )}
            <div className="grid gap-4 sm:grid-cols-2">
              {clips.map((clip) => {
                const key = clip.clip_id
                const audioId = `producer-audio-${clip.clip_id}`
                const isPlaying = playingKey === key
                return (
                  <div key={clip.clip_id} className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60">
                    <div className="relative aspect-square w-full">
                      {clip.image_url ? (
                        <img src={clip.image_url} alt={clip.title || 'Cover'} className="absolute inset-0 h-full w-full object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex h-full w-full items-center justify-center bg-muted text-muted-foreground">No image</div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-100" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Button
                          type="button"
                          size="icon"
                          className="h-14 w-14 rounded-full bg-white/90 text-black shadow-lg transition hover:scale-105"
                          onClick={() => {
                            const el = document.getElementById(audioId) as HTMLAudioElement | null
                            if (!el) return
                            if (el.paused) {
                              if (playingKey && playingKey !== key) {
                                const other = document.getElementById(`producer-audio-${playingKey}`) as HTMLAudioElement | null
                                other?.pause()
                              }
                              el.play()
                              setPlayingKey(key)
                            } else {
                              el.pause()
                              setPlayingKey(null)
                            }
                          }}
                        >
                          {isPlaying ? <Pause className="h-6 w-6" /> : <Play className="h-6 w-6" />}
                        </Button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-3 p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">{clip.title || 'Untitled'}</p>
                        {clip.mv && <p className="truncate text-xs text-muted-foreground">{clip.mv}</p>}
                      </div>
                      <div className="flex shrink-0 gap-2">
                        <Button asChild size="icon" className="h-8 w-8">
                          <a href={clip.audio_url || '#'} download title="Download">
                            <DownloadIcon className="h-4 w-4" />
                          </a>
                        </Button>
                      </div>
                    </div>
                    <audio id={audioId} src={clip.audio_url || ''} preload="none" onEnded={() => setPlayingKey(null)} />
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
