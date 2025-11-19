'use client'

import { useState } from 'react'
import { Sparkles, Music3, TimerReset, Gauge, Loader2, Play, Pause, Download as DownloadIcon, ExternalLink } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useMelodyStore } from '@/lib/melody-store'
import { createSong, pollForAudio } from '@/lib/musicapi'
import type { SonicClip } from '@/lib/musicapi'

const styles = ['Afrobeat', 'Amapiano', 'Makossa', 'Soul', 'Hip Hop']

export default function PromptLabPage() {
  const addPromptRequest = useMelodyStore((state) => state.addPromptRequest)
  const updatePromptStatus = useMelodyStore((state) => state.updatePromptStatus)
  const promptHistory = useMelodyStore((state) => state.promptHistory)

  const [prompt, setPrompt] = useState('Upbeat Makossa groove with electric guitars and brass stabs.')
  const [style, setStyle] = useState(styles[0])
  const [tempo, setTempo] = useState(108)
  const [duration, setDuration] = useState(30)
  const [isGenerating, setIsGenerating] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imagesByRequestId, setImagesByRequestId] = useState<Record<string, string | undefined>>({})
  const [lyricsByRequestId, setLyricsByRequestId] = useState<Record<string, string | undefined>>({})
  const [clipsByRequestId, setClipsByRequestId] = useState<Record<string, SonicClip[] | undefined>>({})
  const [playingClipKey, setPlayingClipKey] = useState<string | null>(null)
  const [title, setTitle] = useState('')
  const [tags, setTags] = useState('')
  const [negativeTags, setNegativeTags] = useState('')
  const [styleWeight, setStyleWeight] = useState(0.5)
  const [weirdness, setWeirdness] = useState(0.5)
  const [instrumental, setInstrumental] = useState(false)
  const [model, setModel] = useState('sonic-v5')

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault()
    setError(null)
    setIsGenerating(true)
    const request = addPromptRequest({ prompt, style, tempo, duration })

    try {
      // Kick off MusicAPI job via server-side proxy
      const payload = {
        custom_mode: true,
        prompt, // treat as lyrics
        title: title || `${style} Idea` ,
        tags: [tags, style].filter(Boolean).join(', ').toLowerCase(),
        style_weight: styleWeight,
        weirdness_constraint: weirdness,
        negative_tags: negativeTags,
        gpt_description_prompt: '',
        make_instrumental: instrumental,
        mv: model,
      }
      const { task_id } = await createSong(payload)

      // Poll for audio/image
      const result = await pollForAudio(task_id, { intervalMs: 15000, maxAttempts: 60 })
      if (!result?.clips || result.clips.length === 0) {
        throw new Error('Generation in progress or no audio yet. Please try again in a moment.')
      }
      // Use first clip as previewUrl for quick access
      updatePromptStatus(request.id, 'ready', result.clips[0].audio_url)
      setClipsByRequestId((prev) => ({ ...prev, [request.id]: result.clips }))
      const firstWithImage = result.clips.find((c) => c.image_url)?.image_url
      if (firstWithImage) setImagesByRequestId((prev) => ({ ...prev, [request.id]: firstWithImage }))
      const lyrics = result.clips.find((c) => c.lyrics)?.lyrics
      if (lyrics) setLyricsByRequestId((prev) => ({ ...prev, [request.id]: lyrics }))
    } catch (e) {
      updatePromptStatus(request.id, 'draft')
      setError(e instanceof Error ? e.message : 'Failed to generate audio')
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <div className="space-y-8">
      <Card className="rounded-2xl border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl">
            <Sparkles className="h-6 w-6 text-primary" />
            Prompt-to-Music Lab
          </CardTitle>
          <CardDescription>
            Describe the mood, instrumentation, and vibe. We’ll render a fully produced preview.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-6" onSubmit={handleGenerate}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Lyrics</label>
              <Textarea
                rows={6}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Paste or write your song lyrics here"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Title</label>
                <Input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`${style} Idea`}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Tags (comma-separated)</label>
                <Input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="afro, afro-fusion, cameroon, pidgin"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Negative Tags</label>
                <Input
                  type="text"
                  value={negativeTags}
                  onChange={(e) => setNegativeTags(e.target.value)}
                  placeholder="piano"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Gauge className="h-4 w-4" />
                  Style Weight ({styleWeight.toFixed(1)})
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={styleWeight}
                  onChange={(e) => setStyleWeight(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <TimerReset className="h-4 w-4" />
                  Weirdness ({weirdness.toFixed(1)})
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.1}
                  value={weirdness}
                  onChange={(e) => setWeirdness(parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Model</label>
                <select
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  value={model}
                  onChange={(e) => setModel(e.target.value)}
                >
                  <option value="sonic-v5">sonic-v5</option>
                </select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <input
                id="instrumental"
                type="checkbox"
                checked={instrumental}
                onChange={(e) => setInstrumental(e.target.checked)}
                className="h-4 w-4"
              />
              <label htmlFor="instrumental" className="text-sm text-foreground">
                Make instrumental
              </label>
            </div>
            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}
            <Button type="submit" className="gap-2" disabled={isGenerating}>
              {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
              Generate Audio
            </Button>
          </form>
        </CardContent>
      </Card>

      {isGenerating && (
        <Card className="rounded-2xl border-border/50">
          <CardContent className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 w-1/3 rounded bg-muted" />
              <div className="h-24 w-full rounded bg-muted" />
              <div className="flex gap-3">
                <div className="h-10 w-24 rounded bg-muted" />
                <div className="h-10 w-24 rounded bg-muted" />
              </div>
              <p className="text-sm text-muted-foreground">Generating... This may take a minute.</p>
            </div>
          </CardContent>
        </Card>
      )}

      <Card className="rounded-2xl border-border/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl">
            <Music3 className="h-5 w-5 text-primary" />
            Recent Generations
          </CardTitle>
          <CardDescription>Instantly accessible drafts saved to your device.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {promptHistory.length === 0 && (
            <div className="rounded-2xl border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
              No generations yet. Run your first prompt to populate this feed.
            </div>
          )}
          {promptHistory.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-2 rounded-2xl border border-border/60 bg-card/60 p-4 md:flex-row md:items-center md:justify-between"
            >
              <div>
                <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{item.style}</p>
                <p className="text-base font-semibold">{item.prompt}</p>
                <p className="text-xs text-muted-foreground">
                  {item.tempo} BPM · {item.duration}s · {new Date(item.createdAt).toLocaleTimeString()}
                </p>
              </div>
              {item.status === 'ready' && clipsByRequestId[item.id]?.length ? (
                <div className="w-full space-y-3">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {clipsByRequestId[item.id]!.map((clip) => {
                      const key = `${item.id}:${clip.clip_id}`
                      const audioId = `audio-${item.id}-${clip.clip_id}`
                      const isPlaying = playingClipKey === key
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
                                    // pause any other
                                    if (playingClipKey && playingClipKey !== key) {
                                      const other = document.getElementById(`audio-${playingClipKey.split(':')[0]}-${playingClipKey.split(':')[1]}`) as HTMLAudioElement | null
                                      other?.pause()
                                    }
                                    el.play()
                                    setPlayingClipKey(key)
                                  } else {
                                    el.pause()
                                    setPlayingClipKey(null)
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
                              {clip.tags && <p className="truncate text-xs text-muted-foreground">{clip.tags}</p>}
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <Button asChild variant="outline" size="icon" className="h-8 w-8">
                                <a href={clip.audio_url || '#'} target="_blank" rel="noopener noreferrer" title="Open">
                                  <ExternalLink className="h-4 w-4" />
                                </a>
                              </Button>
                              <Button asChild size="icon" className="h-8 w-8">
                                <a href={clip.audio_url || '#'} download title="Download">
                                  <DownloadIcon className="h-4 w-4" />
                                </a>
                              </Button>
                            </div>
                          </div>
                          <audio id={audioId} src={clip.audio_url || ''} preload="none" onEnded={() => setPlayingClipKey(null)} />
                        </div>
                      )
                    })}
                  </div>
                  {lyricsByRequestId[item.id] && (
                    <div className="max-h-48 w-full overflow-auto rounded-xl border border-border/60 bg-card/40 p-3 text-sm leading-relaxed text-foreground">
                      {lyricsByRequestId[item.id]}
                    </div>
                  )}
                </div>
              ) : (
                <Button variant="outline" size="sm" disabled>
                  Processing...
                </Button>
              )}
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

