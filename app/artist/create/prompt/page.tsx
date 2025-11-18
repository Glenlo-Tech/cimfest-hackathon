'use client'

import { useState } from 'react'
import { Sparkles, Music3, TimerReset, Gauge, Loader2 } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { useMelodyStore } from '@/lib/melody-store'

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

  const handleGenerate = async (event: React.FormEvent) => {
    event.preventDefault()
    setIsGenerating(true)
    const request = addPromptRequest({ prompt, style, tempo, duration })

    // Simulate generation pipeline
    setTimeout(() => {
      updatePromptStatus(request.id, 'ready')
      setIsGenerating(false)
    }, 2200)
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
              <label className="text-sm font-medium text-foreground">Prompt</label>
              <Textarea
                rows={4}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g. smooth afro-soul duet with talking drums and lush harmonies"
              />
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">Style</label>
                <select
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                >
                  {styles.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <Gauge className="h-4 w-4" />
                  Tempo (BPM)
                </label>
                <Input
                  type="number"
                  min={60}
                  max={200}
                  value={tempo}
                  onChange={(e) => setTempo(parseInt(e.target.value, 10))}
                />
              </div>
              <div className="space-y-2">
                <label className="flex items-center gap-2 text-sm font-medium text-foreground">
                  <TimerReset className="h-4 w-4" />
                  Duration (seconds)
                </label>
                <Input
                  type="number"
                  min={10}
                  max={120}
                  value={duration}
                  onChange={(e) => setDuration(parseInt(e.target.value, 10))}
                />
              </div>
            </div>
            <Button type="submit" className="gap-2" disabled={isGenerating}>
              {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
              Generate Preview
            </Button>
          </form>
        </CardContent>
      </Card>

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
              <Button variant="outline" size="sm" disabled={item.status !== 'ready'}>
                {item.status === 'ready' ? 'Open Preview' : 'Processing...'}
              </Button>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}

