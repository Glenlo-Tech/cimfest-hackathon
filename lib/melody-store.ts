'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type UserRole = 'artist' | 'listener'

export interface ClipSummary {
  clip_id: string
  audio_url?: string
  image_url?: string
  title?: string
  tags?: string
}

export interface PromptRequest {
  id: string
  prompt: string
  style: string
  tempo: number
  duration: number
  createdAt: string
  status: 'draft' | 'processing' | 'ready'
  previewUrl?: string
  imageUrl?: string
  lyrics?: string
  clips?: ClipSummary[]
  archived?: boolean
}

export interface Artist {
  id: string
  name: string
  avatarUrl: string
  verified: boolean
  bio?: string
  location?: string
  followers?: number
}

export interface TrackSummary {
  id: string
  title: string
  description?: string
  genre: string
  mood: string
  bpm: number
  coverUrl: string
  audioUrl?: string
  duration: number
  artist: Artist
  createdAt: string
  status: 'draft' | 'published'
  likes: number
  plays: number
  shares: number
  bookings: number
  fingerprinted: boolean
  recommended?: boolean
  tags?: string[]
}

export interface AnalyticsSnapshot {
  totalPlays: number
  totalTips: number
  bookings: number
  reach: number
  qualityScore: number
}

interface MelodyState {
  userRole: UserRole
  setUserRole: (role: UserRole) => void
  promptHistory: PromptRequest[]
  addPromptRequest: (prompt: Omit<PromptRequest, 'id' | 'createdAt' | 'status'>) => PromptRequest
  updatePromptStatus: (
    id: string,
    status: PromptRequest['status'],
    previewUrl?: string,
    imageUrl?: string,
    lyrics?: string,
    clips?: ClipSummary[]
  ) => void
  archivePrompt: (id: string, archived: boolean) => void
  removePrompt: (id: string) => void
  currentPlayingKey?: string
  setCurrentPlayingKey: (key: string | undefined) => void
  tracks: TrackSummary[]
  addTrack: (track: Omit<TrackSummary, 'id' | 'createdAt' | 'likes' | 'plays' | 'shares' | 'bookings'>) => TrackSummary
  updateTrack: (id: string, updates: Partial<TrackSummary>) => void
  analytics: AnalyticsSnapshot
  updateAnalytics: (data: Partial<AnalyticsSnapshot>) => void
  recommendations: TrackSummary[]
  setRecommendations: (tracks: TrackSummary[]) => void
  artists: Artist[]
  getArtistById: (id: string) => Artist | undefined
  getTracksByArtist: (artistId: string) => TrackSummary[]
}

const artists: Artist[] = [
  { id: 'artist_01', name: 'Glenn T.', avatarUrl: '/covers/makossa.svg', verified: true, bio: 'Afrobeat producer from Douala', location: 'Douala, Cameroon', followers: 12400 },
  { id: 'artist_02', name: 'Sarah M.', avatarUrl: '/covers/desert.svg', verified: true, bio: 'Soul & R&B vocalist', location: 'Yaoundé, Cameroon', followers: 8900 },
  { id: 'artist_03', name: 'Kofi A.', avatarUrl: '/covers/default.svg', verified: false, bio: 'Hip-hop artist', location: 'Bamenda, Cameroon', followers: 5600 },
  { id: 'artist_04', name: 'Amina B.', avatarUrl: '/covers/makossa.svg', verified: true, bio: 'Jazz fusion musician', location: 'Buea, Cameroon', followers: 11200 },
  { id: 'artist_05', name: 'David K.', avatarUrl: '/covers/desert.svg', verified: false, bio: 'Electronic music producer', location: 'Limbe, Cameroon', followers: 3400 },
  { id: 'artist_06', name: 'Fatou D.', avatarUrl: '/covers/default.svg', verified: true, bio: 'Traditional fusion artist', location: 'Garoua, Cameroon', followers: 15600 },
  { id: 'artist_07', name: 'Emmanuel F.', avatarUrl: '/covers/makossa.svg', verified: false, bio: 'Gospel & contemporary', location: 'Bafoussam, Cameroon', followers: 7200 },
  { id: 'artist_08', name: 'Zara L.', avatarUrl: '/covers/desert.svg', verified: true, bio: 'Reggae & dancehall', location: 'Kribi, Cameroon', followers: 9800 },
]

const defaultTracks: TrackSummary[] = [
  {
    id: 'trk-001',
    title: 'Makossa Sunrise',
    description: 'An energetic Afrobeat/Makossa fusion track generated using AI.',
    genre: 'Afrobeat',
    mood: 'Energetic',
    bpm: 108,
    coverUrl: '/covers/makossa.svg',
    duration: 180,
    artist: artists[0],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'published',
    likes: 234,
    plays: 5400,
    shares: 82,
    bookings: 10,
    fingerprinted: true,
    recommended: true,
    tags: ['afrobeat', 'makossa', 'energetic', 'cameroon', 'ai-music'],
  },
  {
    id: 'trk-002',
    title: 'Desert Breeze',
    description: 'A soulful journey through melodic landscapes.',
    genre: 'Soul',
    mood: 'Dreamy',
    bpm: 92,
    coverUrl: '/covers/desert.svg',
    duration: 240,
    artist: artists[1],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    status: 'published',
    likes: 132,
    plays: 3200,
    shares: 45,
    bookings: 4,
    fingerprinted: false,
    recommended: false,
    tags: ['soul', 'dreamy', 'melodic'],
  },
  {
    id: 'trk-003',
    title: 'Urban Flow',
    description: 'Hard-hitting hip-hop with African influences.',
    genre: 'Hip-Hop',
    mood: 'Energetic',
    bpm: 95,
    coverUrl: '/covers/default.svg',
    duration: 195,
    artist: artists[2],
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    status: 'published',
    likes: 89,
    plays: 2100,
    shares: 23,
    bookings: 2,
    fingerprinted: true,
    recommended: true,
    tags: ['hip-hop', 'urban', 'african'],
  },
  {
    id: 'trk-004',
    title: 'Midnight Jazz',
    description: 'Smooth jazz fusion with contemporary elements.',
    genre: 'Jazz',
    mood: 'Chill',
    bpm: 88,
    coverUrl: '/covers/makossa.svg',
    duration: 220,
    artist: artists[3],
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    status: 'published',
    likes: 201,
    plays: 4800,
    shares: 67,
    bookings: 8,
    fingerprinted: true,
    recommended: true,
    tags: ['jazz', 'fusion', 'smooth'],
  },
  {
    id: 'trk-005',
    title: 'Digital Dreams',
    description: 'Electronic soundscape with ambient textures.',
    genre: 'Electronic',
    mood: 'Dreamy',
    bpm: 120,
    coverUrl: '/covers/desert.svg',
    duration: 210,
    artist: artists[4],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    status: 'published',
    likes: 156,
    plays: 3800,
    shares: 54,
    bookings: 5,
    fingerprinted: false,
    recommended: false,
    tags: ['electronic', 'ambient', 'digital'],
  },
  {
    id: 'trk-006',
    title: 'Heritage Rhythms',
    description: 'Traditional Cameroonian music with modern production.',
    genre: 'Traditional',
    mood: 'Energetic',
    bpm: 110,
    coverUrl: '/covers/default.svg',
    duration: 195,
    artist: artists[5],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    status: 'published',
    likes: 312,
    plays: 7200,
    shares: 98,
    bookings: 15,
    fingerprinted: true,
    recommended: true,
    tags: ['traditional', 'cameroon', 'heritage'],
  },
  {
    id: 'trk-007',
    title: 'Heavenly Praise',
    description: 'Uplifting gospel track with powerful vocals.',
    genre: 'Gospel',
    mood: 'Energetic',
    bpm: 105,
    coverUrl: '/covers/makossa.svg',
    duration: 225,
    artist: artists[6],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    status: 'published',
    likes: 178,
    plays: 4100,
    shares: 61,
    bookings: 7,
    fingerprinted: false,
    recommended: false,
    tags: ['gospel', 'praise', 'uplifting'],
  },
  {
    id: 'trk-008',
    title: 'Island Vibes',
    description: 'Reggae-infused dancehall with tropical energy.',
    genre: 'Reggae',
    mood: 'Chill',
    bpm: 85,
    coverUrl: '/covers/desert.svg',
    duration: 200,
    artist: artists[7],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'published',
    likes: 245,
    plays: 5900,
    shares: 89,
    bookings: 12,
    fingerprinted: true,
    recommended: true,
    tags: ['reggae', 'dancehall', 'tropical'],
  },
  {
    id: 'trk-009',
    title: 'City Lights',
    description: 'Afrobeat anthem for the urban nightlife.',
    genre: 'Afrobeat',
    mood: 'Energetic',
    bpm: 115,
    coverUrl: '/covers/default.svg',
    duration: 190,
    artist: artists[0],
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    status: 'published',
    likes: 167,
    plays: 3600,
    shares: 48,
    bookings: 6,
    fingerprinted: true,
    recommended: false,
    tags: ['afrobeat', 'urban', 'nightlife'],
  },
  {
    id: 'trk-010',
    title: 'Serenity',
    description: 'Peaceful acoustic arrangement with soulful vocals.',
    genre: 'Soul',
    mood: 'Dreamy',
    bpm: 75,
    coverUrl: '/covers/makossa.svg',
    duration: 250,
    artist: artists[1],
    createdAt: new Date(Date.now() - 86400000 * 8).toISOString(),
    status: 'published',
    likes: 198,
    plays: 4500,
    shares: 72,
    bookings: 9,
    fingerprinted: false,
    recommended: true,
    tags: ['soul', 'acoustic', 'peaceful'],
  },
  {
    id: 'trk-011',
    title: 'Bass Drop',
    description: 'Heavy bass electronic track with African percussion.',
    genre: 'Electronic',
    mood: 'Energetic',
    bpm: 130,
    coverUrl: '/covers/desert.svg',
    duration: 180,
    artist: artists[4],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    status: 'published',
    likes: 134,
    plays: 2900,
    shares: 39,
    bookings: 3,
    fingerprinted: false,
    recommended: false,
    tags: ['electronic', 'bass', 'percussion'],
  },
  {
    id: 'trk-012',
    title: 'Freedom Song',
    description: 'Powerful anthem celebrating African unity.',
    genre: 'Afrobeat',
    mood: 'Energetic',
    bpm: 112,
    coverUrl: '/covers/default.svg',
    duration: 210,
    artist: artists[5],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    status: 'published',
    likes: 289,
    plays: 6800,
    shares: 105,
    bookings: 18,
    fingerprinted: true,
    recommended: true,
    tags: ['afrobeat', 'unity', 'anthem'],
  },
  {
    id: 'trk-013',
    title: 'Smooth Operator',
    description: 'Jazzy instrumental with smooth saxophone leads.',
    genre: 'Jazz',
    mood: 'Chill',
    bpm: 90,
    coverUrl: '/covers/makossa.svg',
    duration: 235,
    artist: artists[3],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    status: 'published',
    likes: 223,
    plays: 5200,
    shares: 78,
    bookings: 11,
    fingerprinted: true,
    recommended: false,
    tags: ['jazz', 'instrumental', 'saxophone'],
  },
  {
    id: 'trk-014',
    title: 'Street Anthem',
    description: 'Raw hip-hop with authentic African storytelling.',
    genre: 'Hip-Hop',
    mood: 'Energetic',
    bpm: 98,
    coverUrl: '/covers/desert.svg',
    duration: 205,
    artist: artists[2],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'published',
    likes: 112,
    plays: 2700,
    shares: 34,
    bookings: 4,
    fingerprinted: false,
    recommended: true,
    tags: ['hip-hop', 'street', 'storytelling'],
  },
  {
    id: 'trk-015',
    title: 'Worship Hour',
    description: 'Contemporary gospel with modern production.',
    genre: 'Gospel',
    mood: 'Energetic',
    bpm: 108,
    coverUrl: '/covers/default.svg',
    duration: 240,
    artist: artists[6],
    createdAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    status: 'published',
    likes: 256,
    plays: 6100,
    shares: 92,
    bookings: 14,
    fingerprinted: true,
    recommended: true,
    tags: ['gospel', 'worship', 'contemporary'],
  },
  {
    id: 'trk-016',
    title: 'Beach Party',
    description: 'Upbeat reggae track perfect for summer vibes.',
    genre: 'Reggae',
    mood: 'Chill',
    bpm: 88,
    coverUrl: '/covers/makossa.svg',
    duration: 195,
    artist: artists[7],
    createdAt: new Date(Date.now() - 86400000 * 1).toISOString(),
    status: 'published',
    likes: 189,
    plays: 4300,
    shares: 65,
    bookings: 8,
    fingerprinted: false,
    recommended: false,
    tags: ['reggae', 'summer', 'beach'],
  },
  {
    id: 'trk-017',
    title: 'Neon Nights',
    description: 'Synthwave electronic track with retro vibes.',
    genre: 'Electronic',
    mood: 'Dreamy',
    bpm: 125,
    coverUrl: '/covers/desert.svg',
    duration: 215,
    artist: artists[4],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    status: 'published',
    likes: 145,
    plays: 3400,
    shares: 51,
    bookings: 5,
    fingerprinted: false,
    recommended: false,
    tags: ['electronic', 'synthwave', 'retro'],
  },
  {
    id: 'trk-018',
    title: 'Dancehall Queen',
    description: 'Empowering dancehall track with strong vocals.',
    genre: 'Reggae',
    mood: 'Energetic',
    bpm: 100,
    coverUrl: '/covers/default.svg',
    duration: 185,
    artist: artists[7],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    status: 'published',
    likes: 201,
    plays: 4800,
    shares: 73,
    bookings: 10,
    fingerprinted: true,
    recommended: true,
    tags: ['reggae', 'dancehall', 'empowering'],
  },
  {
    id: 'trk-019',
    title: 'Soul Connection',
    description: 'Intimate soul ballad with emotional depth.',
    genre: 'Soul',
    mood: 'Dreamy',
    bpm: 70,
    coverUrl: '/covers/makossa.svg',
    duration: 260,
    artist: artists[1],
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    status: 'published',
    likes: 267,
    plays: 6400,
    shares: 96,
    bookings: 13,
    fingerprinted: true,
    recommended: true,
    tags: ['soul', 'ballad', 'emotional'],
  },
  {
    id: 'trk-020',
    title: 'Rhythm Nation',
    description: 'High-energy Afrobeat with infectious rhythms.',
    genre: 'Afrobeat',
    mood: 'Energetic',
    bpm: 118,
    coverUrl: '/covers/desert.svg',
    duration: 200,
    artist: artists[0],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'published',
    likes: 178,
    plays: 3900,
    shares: 56,
    bookings: 7,
    fingerprinted: false,
    recommended: false,
    tags: ['afrobeat', 'rhythm', 'infectious'],
  },
  {
    id: 'trk-021',
    title: 'Jazz Café',
    description: 'Relaxing jazz piece perfect for evening listening.',
    genre: 'Jazz',
    mood: 'Chill',
    bpm: 82,
    coverUrl: '/covers/default.svg',
    duration: 230,
    artist: artists[3],
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    status: 'published',
    likes: 234,
    plays: 5500,
    shares: 81,
    bookings: 12,
    fingerprinted: true,
    recommended: false,
    tags: ['jazz', 'relaxing', 'evening'],
  },
  {
    id: 'trk-022',
    title: 'Gospel Power',
    description: 'Uplifting gospel with powerful choir arrangements.',
    genre: 'Gospel',
    mood: 'Energetic',
    bpm: 110,
    coverUrl: '/covers/makossa.svg',
    duration: 245,
    artist: artists[6],
    createdAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    status: 'published',
    likes: 298,
    plays: 7100,
    shares: 112,
    bookings: 20,
    fingerprinted: true,
    recommended: true,
    tags: ['gospel', 'choir', 'powerful'],
  },
  {
    id: 'trk-023',
    title: 'Hip-Hop Legacy',
    description: 'Classic hip-hop vibes with modern production.',
    genre: 'Hip-Hop',
    mood: 'Energetic',
    bpm: 96,
    coverUrl: '/covers/desert.svg',
    duration: 195,
    artist: artists[2],
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    status: 'published',
    likes: 156,
    plays: 3700,
    shares: 47,
    bookings: 6,
    fingerprinted: false,
    recommended: false,
    tags: ['hip-hop', 'classic', 'modern'],
  },
]

const defaultAnalytics: AnalyticsSnapshot = {
  totalPlays: 12560,
  totalTips: 820,
  bookings: 6,
  reach: 4200,
  qualityScore: 84,
}

const storage = createJSONStorage(() => {
  if (typeof window === 'undefined') {
    return {
      getItem: () => null,
      setItem: () => {},
      removeItem: () => {},
      key: () => null,
      clear: () => {},
      length: 0,
    } as Storage
  }
  return window.localStorage
})

// Migration function to ensure old tracks have artists
function migrateTracks(tracks: TrackSummary[]): TrackSummary[] {
  const fallbackArtist: Artist = {
    id: 'unknown',
    name: 'Unknown Artist',
    avatarUrl: '/covers/default.svg',
    verified: false,
  }

  return tracks.map((track) => {
    if (!track.artist) {
      return {
        ...track,
        artist: fallbackArtist,
        duration: track.duration || 180,
        shares: track.shares || 0,
        bookings: track.bookings || 0,
      }
    }
    return {
      ...track,
      duration: track.duration || 180,
      shares: track.shares || 0,
      bookings: track.bookings || 0,
    }
  })
}

export const useMelodyStore = create<MelodyState>()(
  persist(
    (set, get) => ({
      userRole: 'artist',
      setUserRole: (role) => set({ userRole: role }),
      promptHistory: [],
      addPromptRequest: (payload) => {
        const newPrompt: PromptRequest = {
          id: `prompt-${Date.now()}`,
          prompt: payload.prompt,
          style: payload.style,
          tempo: payload.tempo,
          duration: payload.duration,
          createdAt: new Date().toISOString(),
          status: 'processing',
          archived: false,
        }
        set((state) => ({ promptHistory: [newPrompt, ...state.promptHistory] }))
        return newPrompt
      },
      updatePromptStatus: (id, status, previewUrl, imageUrl, lyrics, clips) =>
        set((state) => ({
          promptHistory: state.promptHistory.map((prompt) =>
            prompt.id === id
              ? {
                  ...prompt,
                  status,
                  previewUrl: previewUrl ?? prompt.previewUrl,
                  imageUrl: imageUrl ?? prompt.imageUrl,
                  lyrics: lyrics ?? prompt.lyrics,
                  clips: clips ?? prompt.clips,
                }
              : prompt
          ),
        })),
      archivePrompt: (id, archived) =>
        set((state) => ({
          promptHistory: state.promptHistory.map((p) => (p.id === id ? { ...p, archived } : p)),
        })),
      removePrompt: (id) =>
        set((state) => ({
          promptHistory: state.promptHistory.filter((p) => p.id !== id),
        })),
      currentPlayingKey: undefined,
      setCurrentPlayingKey: (key) => set({ currentPlayingKey: key }),
      tracks: defaultTracks,
      addTrack: (payload) => {
        const newTrack: TrackSummary = {
          id: `track-${Date.now()}`,
          title: payload.title,
          description: payload.description,
          genre: payload.genre,
          mood: payload.mood,
          bpm: payload.bpm,
          coverUrl: payload.coverUrl,
          audioUrl: payload.audioUrl,
          duration: payload.duration,
          artist: payload.artist,
          createdAt: new Date().toISOString(),
          status: payload.status ?? 'draft',
          likes: 0,
          plays: 0,
          shares: 0,
          bookings: 0,
          fingerprinted: payload.fingerprinted ?? false,
          recommended: payload.recommended,
          tags: payload.tags,
        }
        set((state) => ({ tracks: [newTrack, ...state.tracks] }))
        return newTrack
      },
      updateTrack: (id, updates) =>
        set((state) => ({
          tracks: state.tracks.map((track) =>
            track.id === id ? { ...track, ...updates } : track
          ),
        })),
      analytics: defaultAnalytics,
      updateAnalytics: (data) =>
        set((state) => ({
          analytics: { ...state.analytics, ...data },
        })),
      recommendations: defaultTracks.filter((track) => track.recommended),
      setRecommendations: (tracks) => set({ recommendations: tracks }),
      artists,
      getArtistById: (id) => artists.find((a) => a.id === id),
      getTracksByArtist: (artistId) => {
        const state = get()
        return state.tracks.filter((track) => track.artist?.id === artistId)
      },
    }),
    {
      name: 'melody-matrix-store',
      storage,
      partialize: (state) => ({
        userRole: state.userRole,
        promptHistory: state.promptHistory,
        tracks: state.tracks,
        analytics: state.analytics,
        currentPlayingKey: state.currentPlayingKey,
      }),
      onRehydrateStorage: () => (state) => {
        if (state?.tracks) {
          const migratedTracks = migrateTracks(state.tracks)
          state.tracks = migratedTracks
        }
      },
    }
  )
)

