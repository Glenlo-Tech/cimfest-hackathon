'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { MainNav } from '@/components/layout/main-nav'
import { ArtistSidebar } from '@/components/layout/artist-sidebar'

export default function ArtistLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isStudioRoute = pathname === '/artist/create/studio'

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <div className="flex min-h-[calc(100vh-64px)]">
        <ArtistSidebar />
        <div className="flex-1 border-l border-border/50 bg-background">
          {isStudioRoute ? (
            <div className="h-[calc(100vh-64px)] max-w-7xl overflow-hidden">
              {children}
            </div>
          ) : (
            <div className="mx-auto min-h-full max-w-7xl bg-background px-6 py-8">{children}</div>
          )}
        </div>
      </div>
    </div>
  )
}

