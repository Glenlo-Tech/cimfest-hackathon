'use client'

import type { ReactNode } from 'react'
import { usePathname } from 'next/navigation'
import { MainNav } from '@/components/layout/main-nav'
import { ArtistSidebar } from '@/components/layout/artist-sidebar'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger, SheetClose } from '@/components/ui/sheet'
import { Menu, LayoutDashboard, Sparkles, Radio, BarChart3, ShieldCheck, Music4, Wand2 } from 'lucide-react'

export default function ArtistLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const isStudioRoute = pathname === '/artist/create/studio'

  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <div className="flex min-h-[calc(100vh-64px)]">
        <ArtistSidebar />
        <div className="flex-1 border-l border-border/50 bg-background">
          {/* Mobile sidebar trigger */}
          <div className="flex items-center justify-between border-b border-border/60 px-4 py-3 md:hidden">
            <div className="text-sm font-medium">Artist Dashboard</div>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left">
                <SheetHeader>
                  <SheetTitle className="text-base">Artist HQ</SheetTitle>
                </SheetHeader>
                <nav className="mt-2 flex flex-col gap-2 p-2 text-sm">
                  {[
                    { href: '/artist', label: 'Overview', icon: LayoutDashboard },
                    { href: '/artist/create/prompt', label: 'AI Prompt Lab', icon: Sparkles },
                    { href: '/artist/create/producer', label: 'AI Producer Lab', icon: Sparkles },
                    { href: '/artist/create/studio', label: 'Pro Studio', icon: Music4 },
                    { href: '/artist/tracks', label: 'My Tracks', icon: Radio },
                    { href: '/artist/analytics', label: 'Analytics', icon: BarChart3 },
                    { href: '/artist/security', label: 'Security', icon: ShieldCheck },
                    { href: '/artist/ai-tools', label: 'AI Enhancements', icon: Wand2 },
                  ].map((l) => {
                    const Icon = l.icon
                    const active = pathname === l.href
                    return (
                      <SheetClose asChild key={l.href}>
                        <Link
                          href={l.href}
                          className={`flex items-center gap-3 rounded-md px-3 py-2 ${
                            active ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                          }`}
                        >
                          <Icon className="h-4 w-4" /> {l.label}
                        </Link>
                      </SheetClose>
                    )
                  })}
                </nav>
              </SheetContent>
            </Sheet>
          </div>
          {isStudioRoute ? (
            <div className="h-[calc(100vh-64px)] max-w-7xl overflow-hidden">
              {children}
            </div>
          ) : (
            <div className="mx-auto min-h-full max-w-7xl bg-background px-4 sm:px-6 py-6 sm:py-8">{children}</div>
          )}
        </div>
      </div>
    </div>
  )
}

