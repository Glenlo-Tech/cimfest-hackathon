'use client'

import { useState } from 'react'
import { Sparkles, Music3, TimerReset, Gauge, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useMelodyStore } from '@/lib/melody-store'
import { createSong, pollForAudio } from '@/lib/musicapi'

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
      if (!result?.audioUrl) {
        throw new Error('Generation in progress or no audio yet. Please try again in a moment.')
      }
      updatePromptStatus(request.id, 'ready', result.audioUrl)
      if (result.imageUrl) {
        setImagesByRequestId((prev) => ({ ...prev, [request.id]: result.imageUrl }))
      }
      if (result.clip?.lyrics) {
        setLyricsByRequestId((prev) => ({ ...prev, [request.id]: result.clip?.lyrics }))
      }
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
              {item.status === 'ready' && item.previewUrl ? (
                <div className="flex flex-col items-start gap-2 md:flex-row md:items-center">
                  {imagesByRequestId[item.id] && (
                    <img
                      src={imagesByRequestId[item.id]}
                      alt={item.prompt}
                      className="h-20 w-20 rounded-md object-cover border border-border/60"
                    />
                  )}
                  <audio controls src={item.previewUrl} className="w-64" preload="none" />
                  <div className="flex gap-2">
                    <Button asChild variant="outline" size="sm">
                      <a href={item.previewUrl} target="_blank" rel="noopener noreferrer">
                        Open Preview
                      </a>
                    </Button>
                    <Button asChild size="sm">
                      <a href={item.previewUrl} download>
                        Download
                      </a>
                    </Button>
                  </div>
                  {lyricsByRequestId[item.id] && (
                    <div className="mt-2 max-h-28 w-full overflow-auto rounded-md border border-border/60 bg-card/40 p-2 text-xs text-foreground md:mt-0 md:w-64">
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

