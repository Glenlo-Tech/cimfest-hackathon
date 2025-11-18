import type { ReactNode } from 'react'
import { MainNav } from '@/components/layout/main-nav'
import { ArtistSidebar } from '@/components/layout/artist-sidebar'

export default function ArtistLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <div className="flex">
        <ArtistSidebar />
        <div className="flex-1 border-l border-border/50 bg-muted/10">
          <div className="mx-auto max-w-6xl px-6 py-8">{children}</div>
        </div>
      </div>
    </div>
  )
}

