'use client'

import { ShieldCheck, Fingerprint, AlertTriangle, Globe, ExternalLink, Gavel, CheckCircle2, Shield, Ban } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useMelodyStore } from '@/lib/melody-store'
import { useMemo } from 'react'

export default function ArtistSecurityPage() {
  const tracks = useMelodyStore((state) => state.tracks)
  const updateTrack = useMelodyStore((s) => s.updateTrack)

  const stats = useMemo(() => {
    const total = tracks.length
    const protectedCount = tracks.filter((t) => t.fingerprinted).length
    const unprotected = total - protectedCount
    return { total, protectedCount, unprotected, coverage: total ? Math.round((protectedCount / total) * 100) : 0 }
  }, [tracks])

  const detections = useMemo(() => {
    // Mock detections from popular platforms
    const platforms = ['YouTube', 'TikTok', 'Instagram', 'SoundCloud', 'Facebook', 'Radio FM']
    const domains = ['youtube.com', 'tiktok.com', 'instagram.com', 'soundcloud.com', 'facebook.com', 'radio.fm']
    const rows = tracks.slice(0, 7).map((t, i) => ({
      id: `det-${i}-${t.id}`,
      track: t.title,
      platform: platforms[i % platforms.length],
      domain: domains[i % domains.length],
      url: '#',
      confidence: 72 + ((i * 7) % 25),
      status: i % 3 === 0 ? 'unreviewed' : i % 3 === 1 ? 'whitelisted' : 'actioned',
    }))
    return rows
  }, [tracks])

  const fingerprintPending = () => {
    tracks.filter((t) => !t.fingerprinted).forEach((t) => updateTrack(t.id, { fingerprinted: true }))
  }

  return (
    <div className="space-y-6">
      {/* Sticky mobile subheader */}
      <div className="md:hidden sticky -top-px z-10 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Artist</p>
            <h2 className="text-base font-semibold">Security</h2>
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Ownership</p>
        <h1 className="text-3xl font-semibold">Security Center</h1>
        <p className="text-muted-foreground">Fingerprint, notarize, and monitor for unauthorized use across the web.</p>
      </div>

      {/* Top status + actions */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Protection Coverage</CardTitle>
            <CardDescription className="text-3xl font-semibold">{stats.coverage}%</CardDescription>
          </CardHeader>
          <CardContent className="text-sm text-muted-foreground">{stats.protectedCount} of {stats.total} tracks are fingerprinted</CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Unprotected Tracks</CardTitle>
            <CardDescription className="text-3xl font-semibold">{stats.unprotected}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={fingerprintPending} className="gap-2 w-full">
              <Fingerprint className="h-4 w-4" /> Fingerprint pending tracks
            </Button>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-primary/40 bg-primary/5">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">Blockchain Registry</CardTitle>
            <CardDescription className="text-3xl font-semibold flex items-center gap-2"><ShieldCheck className="h-6 w-6 text-primary" /> Ready</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center gap-2">
            <Button variant="secondary" className="gap-2 w-full">
              <Shield className="h-4 w-4" /> Notarize latest hashes
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Protected vs Unprotected */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-primary" /> Protected Tracks</CardTitle>
            <CardDescription>These tracks are fingerprinted and monitored.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {tracks.filter((t) => t.fingerprinted).slice(0, 6).map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-card/60 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{t.genre} · {t.mood} · {(t.plays || 0).toLocaleString()} plays</p>
                  </div>
                  <span className="text-xs text-primary">Fingerprint ✓</span>
                </div>
              ))}
              {tracks.filter((t) => t.fingerprinted).length === 0 && (
                <p className="text-sm text-muted-foreground">No protected tracks yet.</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-amber-500" /> Unprotected Tracks</CardTitle>
            <CardDescription>Fingerprint these to enable detection.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {tracks.filter((t) => !t.fingerprinted).slice(0, 6).map((t) => (
                <div key={t.id} className="flex items-center justify-between rounded-xl border border-border/60 bg-card/60 p-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="truncate text-xs text-muted-foreground">{t.genre} · {t.mood}</p>
                  </div>
                  <Button size="sm" className="gap-2" onClick={() => updateTrack(t.id, { fingerprinted: true })}>
                    <Fingerprint className="h-3 w-3" /> Protect
                  </Button>
                </div>
              ))}
              {tracks.filter((t) => !t.fingerprinted).length === 0 && (
                <p className="text-sm text-muted-foreground">All tracks are protected.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent detections */}
      <Card className="rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2"><Globe className="h-5 w-5" /> Recent detections</CardTitle>
          <CardDescription>Matches of your tracks found across popular platforms.</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Table on md+ */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr className="border-b border-border/60">
                  <th className="py-2 pr-3 font-medium">Track</th>
                  <th className="py-2 pr-3 font-medium">Platform</th>
                  <th className="py-2 pr-3 font-medium">Confidence</th>
                  <th className="py-2 pr-3 font-medium">Status</th>
                  <th className="py-2 pr-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {detections.map((d) => (
                  <tr key={d.id} className="border-b border-border/40">
                    <td className="py-3 pr-3">
                      <div className="flex items-center gap-2">
                        <span className="truncate max-w-[220px] font-medium">{d.track}</span>
                        <a href={d.url} className="text-xs text-primary inline-flex items-center gap-1 hover:underline">
                          <ExternalLink className="h-3 w-3" /> {d.domain}
                        </a>
                      </div>
                    </td>
                    <td className="py-3 pr-3">{d.platform}</td>
                    <td className="py-3 pr-3">
                      <span className="inline-flex items-center gap-2">
                        <span className="h-1.5 w-20 overflow-hidden rounded bg-muted">
                          <span className="block h-full bg-primary" style={{ width: `${d.confidence}%` }} />
                        </span>
                        <span>{d.confidence}%</span>
                      </span>
                    </td>
                    <td className="py-3 pr-3">
                      {d.status === 'unreviewed' && <span className="rounded-full bg-amber-500/15 text-amber-600 px-2 py-0.5 text-xs">Unreviewed</span>}
                      {d.status === 'whitelisted' && <span className="rounded-full bg-emerald-500/15 text-emerald-600 px-2 py-0.5 text-xs">Whitelisted</span>}
                      {d.status === 'actioned' && <span className="rounded-full bg-red-500/15 text-red-600 px-2 py-0.5 text-xs">Actioned</span>}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <Button size="sm" variant="outline" className="gap-1"><CheckCircle2 className="h-3 w-3" /> Whitelist</Button>
                        <Button size="sm" variant="outline" className="gap-1"><Ban className="h-3 w-3" /> Flag</Button>
                        <Button size="sm" className="gap-1"><Gavel className="h-3 w-3" /> Takedown</Button>
                      </div>
                    </td>
                  </tr>
                ))}
                {detections.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center text-muted-foreground">No detections yet. Once your tracks are protected, we will surface matches here.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {/* Mobile cards */}
          <div className="md:hidden space-y-3">
            {detections.length === 0 && (
              <div className="rounded-2xl border border-dashed border-border/80 p-6 text-sm text-muted-foreground">
                No detections yet. Once your tracks are protected, we will surface matches here.
              </div>
            )}
            {detections.map((d) => (
              <div key={d.id} className="rounded-2xl border border-border/60 bg-card/60 p-3">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold">{d.track}</p>
                    <p className="truncate text-xs text-muted-foreground inline-flex items-center gap-1">
                      {d.platform} · <ExternalLink className="h-3 w-3" /> {d.domain}
                    </p>
                  </div>
                  <span className="shrink-0 text-xs">{d.confidence}%</span>
                </div>
                <div className="mt-2 flex items-center justify-between">
                  <span>
                    {d.status === 'unreviewed' && <span className="rounded-full bg-amber-500/15 text-amber-600 px-2 py-0.5 text-xs">Unreviewed</span>}
                    {d.status === 'whitelisted' && <span className="rounded-full bg-emerald-500/15 text-emerald-600 px-2 py-0.5 text-xs">Whitelisted</span>}
                    {d.status === 'actioned' && <span className="rounded-full bg-red-500/15 text-red-600 px-2 py-0.5 text-xs">Actioned</span>}
                  </span>
                  <div className="flex items-center gap-2">
                    <Button size="sm" variant="outline" className="gap-1"><CheckCircle2 className="h-3 w-3" /> WL</Button>
                    <Button size="sm" variant="outline" className="gap-1"><Ban className="h-3 w-3" /> Flag</Button>
                    <Button size="sm" className="gap-1"><Gavel className="h-3 w-3" /> TD</Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

