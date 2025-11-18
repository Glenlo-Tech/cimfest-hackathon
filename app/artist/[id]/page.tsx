'use client'

import { use } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { MainNav } from '@/components/layout/main-nav'
import { useMelodyStore } from '@/lib/melody-store'
import { TrackCard } from '@/components/cards/track-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { CheckCircle2, MapPin, Users, Calendar, Heart, Gift, Music2, ShieldCheck } from 'lucide-react'

export default function ArtistProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params)
  const getArtistById = useMelodyStore((state) => state.getArtistById)
  const getTracksByArtist = useMelodyStore((state) => state.getTracksByArtist)

  const artist = getArtistById(id)
  const tracks = getTracksByArtist(id)

  if (!artist) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        {/* <MainNav /> */}
        <main className="mx-auto max-w-4xl px-6 py-20 text-center">
          <h1 className="text-2xl font-semibold mb-4">Artist not found</h1>
          <Button asChild>
            <Link href="/explore">Back to Explore</Link>
          </Button>
        </main>
      </div>
    )
  }

  const totalPlays = tracks.reduce((sum, track) => sum + track.plays, 0)
  const totalLikes = tracks.reduce((sum, track) => sum + track.likes, 0)
  const totalBookings = tracks.reduce((sum, track) => sum + track.bookings, 0)

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <main className="mx-auto max-w-6xl px-6 py-10 space-y-8">
        {/* Artist Header */}
        <div className="flex flex-col md:flex-row gap-6">
          <div className="relative h-32 w-32 md:h-40 md:w-40 flex-shrink-0 overflow-hidden rounded-2xl bg-secondary border-2 border-primary/20">
            <Image src={artist.avatarUrl || '/covers/default.svg'} alt={artist.name} fill className="object-cover" />
          </div>
          <div className="flex flex-1 flex-col gap-4">
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <h1 className="text-3xl font-bold">{artist.name}</h1>
                  {artist.verified && (
                    <CheckCircle2 className="h-6 w-6 text-primary" />
                  )}
                </div>
                {artist.bio && <p className="text-muted-foreground mb-2">{artist.bio}</p>}
                {artist.location && (
                  <div className="flex items-center gap-1 text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4" />
                    {artist.location}
                  </div>
                )}
              </div>
              <div className="flex gap-2">
                <Button variant="outline" className="gap-2">
                  <Heart className="h-4 w-4" />
                  Follow
                </Button>
                <Button className="gap-2">
                  <Gift className="h-4 w-4" />
                  Tip Artist
                </Button>
                <Button variant="secondary" className="gap-2">
                  <Calendar className="h-4 w-4" />
                  Book
                </Button>
              </div>
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-6 text-sm">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{artist.followers?.toLocaleString() || 0}</span>
                <span className="text-muted-foreground">followers</span>
              </div>
              <div className="flex items-center gap-2">
                <Music2 className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{tracks.length}</span>
                <span className="text-muted-foreground">tracks</span>
              </div>
              <div className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{totalLikes.toLocaleString()}</span>
                <span className="text-muted-foreground">likes</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{totalBookings}</span>
                <span className="text-muted-foreground">bookings</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-4 md:grid-cols-3">
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Gift className="h-4 w-4" />
                Support Artist
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-3">
                Show your appreciation by sending a tip. 100% goes directly to the artist.
              </p>
              <Button size="sm" className="w-full gap-2">
                <Gift className="h-4 w-4" />
                Send Tip
              </Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                Book Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-3">
                Request this artist for your event, festival, or venue. Direct booking, no middleman.
              </p>
              <Button size="sm" variant="secondary" className="w-full gap-2">
                <Calendar className="h-4 w-4" />
                Request Booking
              </Button>
            </CardContent>
          </Card>

          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center gap-2">
                <ShieldCheck className="h-4 w-4" />
                Protected Content
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-xs text-muted-foreground mb-3">
                {tracks.filter((t) => t.fingerprinted).length} tracks are protected with audio fingerprinting.
              </p>
              <div className="flex items-center gap-1 text-xs text-primary">
                <ShieldCheck className="h-3 w-3" />
                Ownership Secured
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tracks Section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Tracks</h2>
            <span className="text-sm text-muted-foreground">{tracks.length} tracks</span>
          </div>
          {tracks.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2">
              {tracks.map((track) => (
                <TrackCard key={track.id} track={track} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No tracks published yet.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}

