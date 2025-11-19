'use client'

import Link from 'next/link'
import { ArrowRight, Sparkles, ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useMelodyStore } from '@/lib/melody-store'
import { TrackCard } from '@/components/cards/track-card'
import { DashboardTour } from '@/components/tours/dashboard-tour'

export default function ArtistDashboardPage() {
  const analytics = useMelodyStore((state) => state.analytics)
  const tracks = useMelodyStore((state) => state.tracks)

  const formatXAF = (amount: number) =>
    amount.toLocaleString('en-US', {
      style: 'currency',
      currency: 'XAF',
      maximumFractionDigits: 0,
    })

  const stats = [
    { label: 'Total Plays', value: analytics.totalPlays.toLocaleString() },
    { label: 'Tips (XAF)', value: formatXAF(analytics.totalTips) },
    { label: 'Bookings', value: analytics.bookings },
    { label: 'Reach', value: analytics.reach.toLocaleString() },
  ]

  return (
    <div className="space-y-8">
      <DashboardTour />
      {/* Sticky mobile subheader */}
      <div className="md:hidden sticky -top-px z-10 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Artist</p>
            <h2 className="text-base font-semibold">Dashboard</h2>
          </div>
          <Link href="/artist/create/prompt" className="text-xs text-primary underline">Create</Link>
        </div>
      </div>
      <div className="flex flex-col gap-4 rounded-3xl border border-border/60 bg-gradient-to-br from-primary/5 to-background p-8 md:flex-row md:items-center md:justify-between">
        <div className="space-y-3">
          <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Artist Dashboard</p>
          <h1 className="text-3xl font-semibold">Welcome back. Let’s keep the momentum.</h1>
          <p className="text-muted-foreground">
            Track performance, trigger AI enhancements, and publish new music in one hub.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild className="gap-2" id="tour-create-prompt">
            <Link href="/artist/create/prompt">
              Launch Prompt Lab
              <Sparkles className="h-4 w-4" />
            </Link>
          </Button>
          <Button asChild variant="secondary" className="gap-2" id="tour-open-studio">
            <Link href="/artist/create/studio">
              Open Studio
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </div>

      <section id="tour-stats" className="grid gap-4 md:grid-cols-4">
        {stats.map((stat) => (
          <Card key={stat.label} className="rounded-2xl border-border/50">
            <CardHeader>
              <CardTitle className="text-sm text-muted-foreground">{stat.label}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 md:grid-cols-2">
        <Card className="rounded-2xl border-border/50" id="tour-top-tracks">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Top Tracks</CardTitle>
              <CardDescription>Your latest releases in rotation</CardDescription>
            </div>
            <Button asChild variant="ghost" size="sm">
              <Link href="/artist/tracks">View all</Link>
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {tracks.slice(0, 3).map((track) => (
              <TrackCard key={track.id} track={track} />
            ))}
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/50">
          <CardHeader>
            <CardTitle>Ownership & Alerts</CardTitle>
            <CardDescription>Keep assets protected with audio fingerprinting</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-2xl border border-primary/40 bg-primary/10 p-4 text-sm text-primary">
              <ShieldCheck className="mb-2 h-5 w-5" />
              2 tracks pending blockchain notarization. Add them now to receive infringement alerts.
            </div>
            <Button asChild id="tour-security">
              <Link href="/artist/security">Go to security panel</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

