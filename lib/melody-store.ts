'use client'

import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

export type UserRole = 'artist' | 'listener'

export interface PromptRequest {
  id: string
  prompt: string
  style: string
  tempo: number
  duration: number
  createdAt: string
  status: 'draft' | 'processing' | 'ready'
  previewUrl?: string
}

export interface TrackSummary {
  id: string
  title: string
  genre: string
  mood: string
  bpm: number
  key: string
  coverUrl: string
  createdAt: string
  status: 'draft' | 'published'
  likes: number
  plays: number
  fingerprinted: boolean
  recommended?: boolean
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
  updatePromptStatus: (id: string, status: PromptRequest['status'], previewUrl?: string) => void
  tracks: TrackSummary[]
  addTrack: (track: Omit<TrackSummary, 'id' | 'createdAt' | 'likes' | 'plays'>) => TrackSummary
  updateTrack: (id: string, updates: Partial<TrackSummary>) => void
  analytics: AnalyticsSnapshot
  updateAnalytics: (data: Partial<AnalyticsSnapshot>) => void
  recommendations: TrackSummary[]
  setRecommendations: (tracks: TrackSummary[]) => void
}

const defaultTracks: TrackSummary[] = [
  {
    id: 'trk-001',
    title: 'Makossa Sunrise',
    genre: 'Afrobeat',
    mood: 'Energetic',
    bpm: 108,
    key: 'A minor',
    coverUrl: '/covers/makossa.svg',
    createdAt: new Date().toISOString(),
    status: 'published',
    likes: 234,
    plays: 5400,
    fingerprinted: true,
    recommended: true,
  },
  {
    id: 'trk-002',
    title: 'Desert Breeze',
    genre: 'Soul',
    mood: 'Dreamy',
    bpm: 92,
    key: 'C major',
    coverUrl: '/covers/desert.svg',
    createdAt: new Date().toISOString(),
    status: 'published',
    likes: 132,
    plays: 3200,
    fingerprinted: false,
    recommended: false,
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
        }
        set((state) => ({ promptHistory: [newPrompt, ...state.promptHistory] }))
        return newPrompt
      },
      updatePromptStatus: (id, status, previewUrl) =>
        set((state) => ({
          promptHistory: state.promptHistory.map((prompt) =>
            prompt.id === id ? { ...prompt, status, previewUrl } : prompt
          ),
        })),
      tracks: defaultTracks,
      addTrack: (payload) => {
        const newTrack: TrackSummary = {
          id: `track-${Date.now()}`,
          title: payload.title,
          genre: payload.genre,
          mood: payload.mood,
          bpm: payload.bpm,
          key: payload.key,
          coverUrl: payload.coverUrl,
          createdAt: new Date().toISOString(),
          status: payload.status ?? 'draft',
          likes: 0,
          plays: 0,
          fingerprinted: payload.fingerprinted ?? false,
          recommended: payload.recommended,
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
    }),
    {
      name: 'melody-matrix-store',
      storage,
      partialize: (state) => ({
        userRole: state.userRole,
        promptHistory: state.promptHistory,
        tracks: state.tracks,
        analytics: state.analytics,
      }),
    }
  )
)

