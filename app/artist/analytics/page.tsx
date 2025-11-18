'use client'

import { TrendingUp, Users, Activity } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useMelodyStore } from '@/lib/melody-store'
import { Progress } from '@/components/ui/progress'

export default function ArtistAnalyticsPage() {
  const analytics = useMelodyStore((state) => state.analytics)

  return (
    <div className="space-y-8">
      <div>
        <p className="text-sm uppercase tracking-[0.4em] text-muted-foreground">Insights</p>
        <h1 className="text-3xl font-semibold">Growth dashboard</h1>
        <p className="text-muted-foreground">
          Monitor reach, bookings, and quality improvements powered by AI feedback.
        </p>
      </div>

      <section className="grid gap-6 md:grid-cols-3">
        <Card className="rounded-2xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-4 w-4 text-primary" />
              Weekly Growth
            </CardTitle>
            <CardDescription>+12% vs last week</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={70} className="h-2" />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Users className="h-4 w-4 text-primary" />
              Audience
            </CardTitle>
            <CardDescription>{analytics.reach.toLocaleString()} unique listeners</CardDescription>
          </CardHeader>
          <CardContent>
            <Progress value={55} className="h-2" />
          </CardContent>
        </Card>

        <Card className="rounded-2xl border-border/50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Activity className="h-4 w-4 text-primary" />
              Quality Score
            </CardTitle>
            <CardDescription>AI enhancement impact</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{analytics.qualityScore}</p>
          </CardContent>
        </Card>
      </section>
    </div>
  )
}

