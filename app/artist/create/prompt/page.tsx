'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Sparkles, Music3, TimerReset, Gauge, Loader2, Play, Pause, Download as DownloadIcon } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Select, SelectTrigger, SelectContent, SelectValue, SelectItem } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useMelodyStore } from '@/lib/melody-store'
import { createSong, pollForAudio } from '@/lib/musicapi'
import { generateLyrics } from '@/lib/lyrics'
import type { ClipSummary } from '@/lib/melody-store'

const styles = ['Makossa', 'Bikutsi', 'Mboko', 'Afrobeat', 'Amapiano']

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
  const [clipsByRequestId, setClipsByRequestId] = useState<Record<string, ClipSummary[] | undefined>>({})
  const [playingClipKey, setPlayingClipKey] = useState<string | null>(null)
  const globalPlayingKey = useMelodyStore((s) => s.currentPlayingKey)
  const setGlobalPlayingKey = useMelodyStore((s) => s.setCurrentPlayingKey)
  const archivePrompt = useMelodyStore((s) => s.archivePrompt)
  const removePrompt = useMelodyStore((s) => s.removePrompt)
  const [previewClip, setPreviewClip] = useState<ClipSummary | null>(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [previewProgress, setPreviewProgress] = useState(0)
  const [previewDuration, setPreviewDuration] = useState(0)
  const [previewVolume, setPreviewVolume] = useState<number[]>([0.8])
  const [previewLoop, setPreviewLoop] = useState(false)
  const [bufferingKey, setBufferingKey] = useState<string | null>(null)
  const [progressByKey, setProgressByKey] = useState<Record<string, number>>({})
  const [durationByKey, setDurationByKey] = useState<Record<string, number>>({})
  const [volumeByKey, setVolumeByKey] = useState<Record<string, number>>({})
  const [rateByKey, setRateByKey] = useState<Record<string, number>>({})
  const [title, setTitle] = useState('')
  const [tags, setTags] = useState('')
  const [negativeTags, setNegativeTags] = useState('')
  const [styleWeight, setStyleWeight] = useState(0.5)
  const [weirdness, setWeirdness] = useState(0.5)
  const [instrumental, setInstrumental] = useState(false)
  const [model, setModel] = useState('sonic-v5')
  const [description, setDescription] = useState('')
  const [language, setLanguage] = useState('')
  const [isGeneratingLyrics, setIsGeneratingLyrics] = useState(false)
  const loadingMessages = [
    'Warming up the band…',
    'Laying down the groove…',
    'Cooking the melody…',
    'Tuning the mix…',
    'Almost there…',
  ]
  const [loadingMsgIndex, setLoadingMsgIndex] = useState(0)
  useEffect(() => {
    if (!isGenerating) return
    setLoadingMsgIndex(0)
    const id = setInterval(() => {
      setLoadingMsgIndex((i) => (i + 1) % loadingMessages.length)
    }, 1400)
    return () => clearInterval(id)
  }, [isGenerating])

  // Human-readable relative time
  const timeAgo = (iso: string) => {
    const now = Date.now()
    const then = new Date(iso).getTime()
    const diff = Math.max(0, now - then)
    const mins = Math.floor(diff / 60000)
    const hours = Math.floor(mins / 60)
    const days = Math.floor(hours / 24)
    if (mins < 1) return 'just now'
    if (mins < 60) return `${mins}m ago`
    if (hours < 24) return `${hours}h ago`
    return `${days}d ago`
  }

  const handleGenerateLyrics = async () => {
    try {
      setIsGeneratingLyrics(true)
      setError(null)
      const { lyrics } = await generateLyrics({
        description: description || `${style} ${tags || ''} ${prompt || ''}`.trim(),
        style,
        tags,
        language,
      })
      setPrompt(lyrics)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to generate lyrics')
    } finally {
      setIsGeneratingLyrics(false)
    }
  }

  const handleOneClickCompose = async () => {
    // If no lyrics yet, generate from description first, then call the normal generate handler
    if (!prompt.trim()) {
      await handleGenerateLyrics()
    }
    // Submit the form to create music
    const fakeEvent = { preventDefault: () => {} } as unknown as React.FormEvent
    await handleGenerate(fakeEvent)
  }

  // Sync playing indicator with persisted store (component scope)
  useEffect(() => {
    if (globalPlayingKey) {
      setPlayingClipKey(globalPlayingKey)
    } else {
      setPlayingClipKey(null)
    }
  }, [globalPlayingKey])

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
      // Normalize clips to ClipSummary and persist to store so results survive refresh
      const normalized: ClipSummary[] = result.clips.map((c) => ({
        clip_id: c.clip_id,
        audio_url: c.audio_url,
        image_url: c.image_url,
        title: c.title,
        tags: c.tags,
      }))
      const firstAudio = normalized[0]?.audio_url
      const firstImage = normalized.find((c) => c.image_url)?.image_url
      const lyrics = result.clips.find((c) => c.lyrics)?.lyrics
      updatePromptStatus(
        request.id,
        'ready',
        firstAudio,
        firstImage,
        lyrics,
        normalized
      )
      // Also keep local state for immediate UI without waiting for re-render
      setClipsByRequestId((prev) => ({ ...prev, [request.id]: normalized }))
      if (firstImage) setImagesByRequestId((prev) => ({ ...prev, [request.id]: firstImage }))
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
      {/* Sticky mobile subheader */}
      <div className="md:hidden sticky -top-px z-10 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Create</p>
            <h2 className="text-base font-semibold">Prompt Lab</h2>
          </div>
          <span className="text-[10px] rounded-full border px-2 py-1 text-muted-foreground">Cameroon</span>
        </div>
      </div>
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
            <div className="grid gap-4 md:grid-cols-3">
              <div className="md:col-span-2 space-y-2">
                <Label className="text-sm text-foreground">Description (what should the song be about?)</Label>
                <Textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="e.g. Uplifting afro-fusion about starry nights in Cameroon, hopeful vibe"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Language (optional)</Label>
                <Select value={language} onValueChange={(v) => setLanguage(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select language" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">English</SelectItem>
                    <SelectItem value="french">French</SelectItem>
                    <SelectItem value="pidgin">Pidgin</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-2">
                  <Button type="button" variant="outline" className="flex-1" onClick={handleGenerateLyrics} disabled={isGeneratingLyrics}>
                    {isGeneratingLyrics ? 'Generating…' : 'Generate Lyrics'}
                  </Button>
                  <Button type="button" className="flex-1" onClick={handleOneClickCompose} disabled={isGenerating || isGeneratingLyrics}>
                    One‑click Compose
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Gemini will draft lyrics from your description. You can edit before generating audio.</p>
              </div>
            </div>
            <div className="space-y-2">
              <Label className="text-sm text-foreground">Lyrics</Label>
              <Textarea
                rows={6}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Paste or write your song lyrics here"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Title</Label>
                <Input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={`${style} Idea`}
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Tags (comma-separated)</Label>
                <Input
                  type="text"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                  placeholder="afro, afro-fusion, cameroon, pidgin"
                />
                {/* Cameroon style presets (UI helper only) */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {['Makossa','Bikutsi','Mboko'].map((s) => (
                    <button
                      type="button"
                      key={s}
                      className={`rounded-full border px-3 py-1 text-xs ${style===s ? 'border-primary bg-primary/10 text-primary' : 'border-border hover:border-primary/50'}`}
                      onClick={() => {
                        setStyle(s)
                        if (!tags.toLowerCase().includes(s.toLowerCase())) {
                          setTags((t) => (t ? t + `, ${s.toLowerCase()}` : s.toLowerCase()))
                        }
                      }}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Negative Tags</Label>
                <Input
                  type="text"
                  value={negativeTags}
                  onChange={(e) => setNegativeTags(e.target.value)}
                  placeholder="piano"
                />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm text-foreground">
                  <Gauge className="h-4 w-4" /> Style Weight ({styleWeight.toFixed(1)})
                </Label>
                <Slider value={[styleWeight]} min={0} max={1} step={0.1} onValueChange={(v) => setStyleWeight(v[0] ?? 0.5)} />
              </div>
              <div className="space-y-2">
                <Label className="flex items-center gap-2 text-sm text-foreground">
                  <TimerReset className="h-4 w-4" /> Weirdness ({weirdness.toFixed(1)})
                </Label>
                <Slider value={[weirdness]} min={0} max={1} step={0.1} onValueChange={(v) => setWeirdness(v[0] ?? 0.5)} />
              </div>
              <div className="space-y-2">
                <Label className="text-sm text-foreground">Model</Label>
                <Select value={model} onValueChange={(v) => setModel(v)}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Choose model" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="sonic-v5">sonic-v5</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="instrumental" checked={instrumental} onCheckedChange={setInstrumental} />
              <Label htmlFor="instrumental" className="text-sm text-foreground">Make instrumental</Label>
            </div>
            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {error}
              </div>
            )}
            <Button type="submit" className="gap-2 cursor-pointer" disabled={isGenerating}>
              {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
              Generate Audio
            </Button>
          </form>
        </CardContent>
      </Card>

      {isGenerating && (
        <Card className="rounded-2xl border-border/50">
          <CardContent className="p-6">
            <div className="grid gap-6 sm:grid-cols-2">
              {/* Animated Wave / Bars */}
              <div className="relative h-40 rounded-xl border border-border/60 bg-card/50 overflow-hidden">
                <div className="absolute inset-0 flex items-end justify-center gap-1 px-6">
                  {Array.from({ length: 24 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="w-[6px] rounded-sm bg-primary/80"
                      initial={{ scaleY: 0.2, opacity: 0.6 }}
                      animate={{
                        scaleY: [0.3, 1, 0.4, 0.9, 0.35],
                        opacity: [0.6, 1, 0.7, 1, 0.6],
                      }}
                      transition={{ duration: 1.8, repeat: Infinity, delay: (i % 8) * 0.08 }}
                      style={{ height: `${8 + ((i * 11) % 54)}px` }}
                    />
                  ))}
                </div>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
              </div>

              {/* Rotating Messages + Subtle Motion */}
              <div className="flex flex-col items-start justify-center gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2">Generating</p>
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={loadingMsgIndex}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35 }}
                      className="text-lg font-semibold"
                    >
                      {loadingMessages[loadingMsgIndex]}
                    </motion.div>
                  </AnimatePresence>
                  <p className="mt-1 text-sm text-muted-foreground">Hold on tight — your track will be ready shortly.</p>
                </div>
                <div className="flex items-center gap-3">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <motion.span
                      key={i}
                      className="h-2 w-2 rounded-full bg-primary/80"
                      animate={{ opacity: [0.4, 1, 0.4] }}
                      transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              </div>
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
              <div className="flex w-full items-start justify-between gap-3">
                <p className="text-sm uppercase tracking-[0.3em] text-muted-foreground">{item.style}</p>
                <div className="shrink-0 space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => archivePrompt(item.id, !item.archived)}
                  >
                    {item.archived ? 'Unarchive' : 'Archive'}
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      if (confirm('Delete this generation? This cannot be undone.')) removePrompt(item.id)
                    }}
                  >
                    Delete
                  </Button>
                </div>
              </div>
              <div className="w-full">
                <p className="text-base font-semibold">{item.prompt}</p>
                <p className="text-xs text-muted-foreground">
                  {item.tempo} BPM · {item.duration}s · {new Date(item.createdAt).toLocaleTimeString()} • {timeAgo(item.createdAt)}
                </p>
              </div>
              {item.status === 'ready' && ((item.clips && item.clips.length > 0) || clipsByRequestId[item.id]?.length) ? (
                <div className="w-full space-y-3">
                  <div className="grid gap-4 sm:grid-cols-2">
                    {(item.clips ?? clipsByRequestId[item.id]! ).map((clip) => {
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
                                    // apply saved volume/rate
                                    const vol = volumeByKey[key] ?? 0.9
                                    const rate = rateByKey[key] ?? 1
                                    el.volume = vol
                                    el.playbackRate = rate
                                    const startPlay = () => {
                                      setBufferingKey(key)
                                      const p = el.play()
                                      if (p && typeof p.then === 'function') {
                                        p.then(() => {
                                          setBufferingKey((k) => (k === key ? null : k))
                                          setPlayingClipKey(key)
                                          setGlobalPlayingKey(key)
                                        }).catch(() => {
                                          setBufferingKey((k) => (k === key ? null : k))
                                        })
                                      } else {
                                        setPlayingClipKey(key)
                                        setGlobalPlayingKey(key)
                                      }
                                    }
                                    if (el.readyState < 2) {
                                      // Ensure media is (re)loaded, then start on canplay
                                      const onCanPlay = () => {
                                        el.removeEventListener('canplay', onCanPlay)
                                        startPlay()
                                      }
                                      el.addEventListener('canplay', onCanPlay, { once: true })
                                      try { el.load() } catch {}
                                      setBufferingKey(key)
                                    } else {
                                      startPlay()
                                    }
                                  } else {
                                    el.pause()
                                    setPlayingClipKey(null)
                                    setGlobalPlayingKey(undefined)
                                    setBufferingKey((k) => (k === key ? null : k))
                                  }
                                }}
                              >
                                {bufferingKey === key && !isPlaying ? (
                                  <Loader2 className="h-6 w-6 animate-spin" />
                                ) : isPlaying ? (
                                  <Pause className="h-6 w-6" />
                                ) : (
                                  <Play className="h-6 w-6" />
                                )}
                              </Button>
                            </div>
                          </div>
                          <div className="flex items-center justify-between gap-3 p-3">
                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold">{clip.title || 'Untitled'}</p>
                              {clip.tags && <p className="truncate text-xs text-muted-foreground">{clip.tags}</p>}
                            </div>
                            <div className="flex shrink-0 gap-2">
                              <Button asChild size="icon" className="h-8 w-8">
                                <a href={clip.audio_url || '#'} download title="Download">
                                  <DownloadIcon className="h-4 w-4" />
                                </a>
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => {
                                  setPreviewClip(clip)
                                  setIsPreviewOpen(true)
                                  setTimeout(() => {
                                    const el = document.getElementById('modal-audio') as HTMLAudioElement | null
                                    if (el) {
                                      el.volume = previewVolume[0]
                                      el.loop = previewLoop
                                    }
                                  }, 0)
                                }}
                              >
                                Preview
                              </Button>
                            </div>
                          </div>
                          {/* Inline Controls */}
                          <div className="border-t border-border/60 px-3 pb-3">
                            <div className="flex items-center gap-3 pt-2">
                              <div className="flex-1">
                                <Slider
                                  value={[Math.min(progressByKey[key] ?? 0, durationByKey[key] ?? 0)]}
                                  min={0}
                                  max={durationByKey[key] ?? 0}
                                  step={0.1}
                                  onValueChange={(v) => {
                                    const el = document.getElementById(audioId) as HTMLAudioElement | null
                                    if (el && typeof v[0] === 'number') {
                                      el.currentTime = v[0]
                                      setProgressByKey((prev) => ({ ...prev, [key]: v[0] }))
                                    }
                                  }}
                                />
                              </div>
                              <div className="w-24 text-right text-[11px] text-muted-foreground">
                                {(durationByKey[key] ?? 0) > 0
                                  ? `${Math.floor(progressByKey[key] ?? 0)}s / ${Math.floor(durationByKey[key] ?? 0)}s`
                                  : '0s / 0s'}
                              </div>
                            </div>
                            <div className="mt-2 flex items-center gap-3">
                              <Label className="text-xs">Vol</Label>
                              <div className="flex-1">
                                <Slider
                                  value={[volumeByKey[key] ?? 0.9]}
                                  min={0}
                                  max={1}
                                  step={0.05}
                                  onValueChange={(v) => {
                                    setVolumeByKey((prev) => ({ ...prev, [key]: v[0] ?? 0.9 }))
                                    const el = document.getElementById(audioId) as HTMLAudioElement | null
                                    if (el && typeof v[0] === 'number') el.volume = v[0]
                                  }}
                                />
                              </div>
                              <div className="flex items-center gap-2">
                                <Label className="text-xs">Speed</Label>
                                <Select
                                  value={String(rateByKey[key] ?? 1)}
                                  onValueChange={(val) => {
                                    const rate = Number(val) || 1
                                    setRateByKey((prev) => ({ ...prev, [key]: rate }))
                                    const el = document.getElementById(audioId) as HTMLAudioElement | null
                                    if (el) el.playbackRate = rate
                                  }}
                                >
                                  <SelectTrigger className="h-8 w-24">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="0.75">0.75×</SelectItem>
                                    <SelectItem value="1">1×</SelectItem>
                                    <SelectItem value="1.25">1.25×</SelectItem>
                                    <SelectItem value="1.5">1.5×</SelectItem>
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                          </div>
                          <audio
                            id={audioId}
                            src={clip.audio_url || ''}
                            preload="metadata"
                            playsInline
                            onLoadedMetadata={(e) => {
                              const d = e.currentTarget.duration || 0
                              setDurationByKey((prev) => ({ ...prev, [key]: d }))
                            }}
                            onTimeUpdate={(e) => {
                              const el = e.currentTarget
                              setProgressByKey((prev) => ({ ...prev, [key]: el.currentTime }))
                              if (!durationByKey[key] && el.duration) {
                                setDurationByKey((prev) => ({ ...prev, [key]: el.duration }))
                              }
                            }}
                            onWaiting={() => setBufferingKey(key)}
                            onCanPlay={() => setBufferingKey((k) => (k === key ? null : k))}
                            onPlaying={() => setBufferingKey((k) => (k === key ? null : k))}
                            onEnded={() => {
                              setPlayingClipKey(null)
                              setGlobalPlayingKey(undefined)
                              setBufferingKey((k) => (k === key ? null : k))
                            }}
                          />
                        </div>
                      )
                    })}
                  </div>
                  {(item.lyrics ?? lyricsByRequestId[item.id]) && (
                    <div className="max-h-48 w-full overflow-auto rounded-xl border border-border/60 bg-card/40 p-3 text-sm leading-relaxed text-foreground">
                      {item.lyrics ?? lyricsByRequestId[item.id]}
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

      {/* Modal Preview */}
      <Dialog open={isPreviewOpen} onOpenChange={(o) => {
        setIsPreviewOpen(o)
        if (!o) {
          const el = document.getElementById('modal-audio') as HTMLAudioElement | null
          el?.pause()
        }
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>{previewClip?.title || 'Preview'}</DialogTitle>
            {previewClip?.tags && <DialogDescription>{previewClip.tags}</DialogDescription>}
          </DialogHeader>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-border/60">
              {previewClip?.image_url ? (
                <img src={previewClip.image_url} alt={previewClip.title || 'Cover'} className="absolute inset-0 h-full w-full object-cover" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center bg-muted text-muted-foreground">No image</div>
              )}
            </div>
            <div className="flex flex-col justify-between gap-3">
              <audio
                id="modal-audio"
                src={previewClip?.audio_url || ''}
                onTimeUpdate={(e) => {
                  const el = e.currentTarget
                  setPreviewProgress(el.currentTime)
                  setPreviewDuration(el.duration || 0)
                }}
                onEnded={() => setPreviewProgress(0)}
              />
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  size="icon"
                  onClick={() => {
                    const el = document.getElementById('modal-audio') as HTMLAudioElement | null
                    if (!el) return
                    if (el.paused) el.play(); else el.pause()
                  }}
                >
                  <Play className="h-4 w-4" />
                </Button>
                <div className="flex-1">
                  <Slider
                    value={[previewDuration ? Math.min(previewProgress, previewDuration) : 0]}
                    min={0}
                    max={previewDuration || 0}
                    step={0.1}
                    onValueChange={(v) => {
                      const el = document.getElementById('modal-audio') as HTMLAudioElement | null
                      if (el && typeof v[0] === 'number') {
                        el.currentTime = v[0]
                        setPreviewProgress(v[0])
                      }
                    }}
                  />
                </div>
                <div className="w-16 text-right text-xs text-muted-foreground">
                  {previewDuration ? Math.floor(previewProgress) + 's / ' + Math.floor(previewDuration) + 's' : '0s / 0s'}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Label className="text-sm">Volume</Label>
                <div className="flex-1">
                  <Slider
                    value={previewVolume}
                    min={0}
                    max={1}
                    step={0.05}
                    onValueChange={(v) => {
                      setPreviewVolume(v)
                      const el = document.getElementById('modal-audio') as HTMLAudioElement | null
                      if (el && typeof v[0] === 'number') el.volume = v[0]
                    }}
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Switch id="loop" checked={previewLoop} onCheckedChange={(val) => {
                    setPreviewLoop(val)
                    const el = document.getElementById('modal-audio') as HTMLAudioElement | null
                    if (el) el.loop = val
                  }} />
                  <Label htmlFor="loop" className="text-sm">Loop</Label>
                </div>
              </div>
              <div className="mt-2 flex gap-2">
                <Button asChild>
                  <a href={previewClip?.audio_url || '#'} download>
                    <DownloadIcon className="mr-2 h-4 w-4" /> Download
                  </a>
                </Button>
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}

