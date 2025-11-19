'use client'

import { useState, useMemo } from 'react'
import { MainNav } from '@/components/layout/main-nav'
import { useMelodyStore } from '@/lib/melody-store'
import { TrackCard } from '@/components/cards/track-card'
import { Input } from '@/components/ui/input'
import { Search, TrendingUp, Music } from 'lucide-react'
import { getDiscoverItemsShuffled } from '@/components/landing/discover-data'

const moods = ['Energetic', 'Dreamy', 'Chill']
const genres = ['Makossa', 'Bikutsi', 'Hip-Hop', 'Afrobeats', 'Electronic', 'Gospel', 'Reggae', 'Traditional']

export default function ExplorePage() {
  const tracks = useMelodyStore((state) => state.tracks)
  const [activeMood, setActiveMood] = useState<string | null>(null)
  const [activeGenre, setActiveGenre] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')

  // Build a local dataset from DISCOVER audio if no published tracks exist
  const localTracks = useMemo(() => {
    const base = getDiscoverItemsShuffled()
    if (!base.length) return []
    const take = 24
    const pool = Array.from({ length: take }, (_, i) => base[i % base.length])
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)]
    const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
    return pool.map((item, i) => {
      // Try to parse "Artist – Title" or "Artist - Title"
      let artistName = 'Various Artists'
      let trackTitle = item.title
      const byEnDash = item.title.split(' – ')
      const byDash = item.title.split(' - ')
      if (byEnDash.length === 2) {
        artistName = byEnDash[0].trim()
        trackTitle = byEnDash[1].trim()
      } else if (byDash.length === 2) {
        artistName = byDash[0].trim()
        trackTitle = byDash[1].trim()
      }
      const genre = pick(genres)
      const mood = pick(moods)
      const duration = 140 + Math.floor(Math.random() * 140)
      const plays = 100 + Math.floor(Math.random() * 50000)
      const likes = Math.floor(plays * (0.05 + Math.random() * 0.1))
      const shares = Math.floor(plays * (0.01 + Math.random() * 0.03))
      return {
        id: `local-${i}-${item.clip_id}`,
        title: trackTitle,
        coverUrl: '/covers/default.svg',
        artist: { id: slug(artistName) || 'various', name: artistName, verified: false, avatarUrl: '/covers/default.svg' },
        description: `${genre} · ${mood} · Local sample`,
        tags: [genre, mood],
        genre,
        mood,
        bpm: 90 + Math.floor(Math.random() * 60),
        duration,
        plays,
        likes,
        shares,
        fingerprinted: false,
        status: 'published',
        audioUrl: item.audio_url,
      }
    })
  }, [])

  const publishedStore = useMemo(() => tracks.filter((t) => t.status === 'published'), [tracks])
  const dataSource = useMemo(() => {
    const combined = [...(publishedStore as any[]), ...(localTracks as any[])]
    // simple shuffle
    for (let i = combined.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[combined[i], combined[j]] = [combined[j], combined[i]]
    }
    return combined
  }, [publishedStore, localTracks])

  const filtered = useMemo(() => {
    let result = (dataSource as any[]).filter((track) => track.status === 'published')

    if (activeMood) {
      result = result.filter((track) => track.mood === activeMood)
    }

    if (activeGenre) {
      result = result.filter((track) => track.genre === activeGenre)
    }

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (track) =>
          track.title.toLowerCase().includes(query) ||
          track.artist.name.toLowerCase().includes(query) ||
          track.description?.toLowerCase().includes(query) ||
          track.tags?.some((tag: string) => tag.toLowerCase().includes(query))
      )
    }

    return result
  }, [dataSource, activeMood, activeGenre, searchQuery])

  const trending = useMemo(() => {
    return [...(dataSource as any[])]
      .filter((t) => t.status === 'published')
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 5)
  }, [dataSource])

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <main className="mx-auto max-w-7xl px-6 py-10 space-y-8">
        <header className="space-y-4">
          <div className="flex items-center gap-2">
            <Music className="h-6 w-6 text-primary" />
            <h1 className="text-4xl font-semibold">Explore Melody Matrix</h1>
          </div>
          <p className="text-muted-foreground max-w-2xl">
            Discover {dataSource.filter((t: any) => t.status === 'published').length}+ tracks from emerging artists.
            Stream, share, and support creators directly.
          </p>
        </header>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search tracks, artists, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10 h-12"
          />
        </div>

        {/* Trending Section */}
        {!searchQuery && !activeMood && !activeGenre && (
          <section className="space-y-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-primary" />
              <h2 className="text-xl font-semibold">Trending Now</h2>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {trending.map((track: any) => (
                <TrackCard key={track.id} track={track} />
              ))}
            </div>
          </section>
        )}

        {/* Filters */}
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">Filter by Mood</h3>
            <div className="flex flex-wrap gap-2">
              {moods.map((mood) => (
                <button
                  key={mood}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                    activeMood === mood
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setActiveMood(activeMood === mood ? null : mood)}
                >
                  {mood}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium mb-3 text-muted-foreground">Filter by Genre</h3>
            <div className="flex flex-wrap gap-2">
              {genres.map((genre) => (
                <button
                  key={genre}
                  className={`rounded-full border px-4 py-2 text-sm transition-colors ${
                    activeGenre === genre
                      ? 'border-primary bg-primary/10 text-primary'
                      : 'border-border hover:border-primary/50'
                  }`}
                  onClick={() => setActiveGenre(activeGenre === genre ? null : genre)}
                >
                  {genre}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Results */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              {searchQuery || activeMood || activeGenre ? 'Search Results' : 'All Tracks'}
            </h2>
            <span className="text-sm text-muted-foreground">{filtered.length} tracks</span>
          </div>
          {filtered.length > 0 ? (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((track: any) => (
                <TrackCard key={track.id} track={track} />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-muted-foreground">
              <p>No tracks found. Try adjusting your filters or search query.</p>
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
