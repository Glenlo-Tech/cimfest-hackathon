'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  Sparkles,
  Radio,
  BarChart3,
  ShieldCheck,
  Music4,
  Wand2,
} from 'lucide-react'

const links = [
  { href: '/artist', label: 'Overview', icon: LayoutDashboard },
  { href: '/artist/create/prompt', label: 'AI Prompt Lab', icon: Sparkles },
  { href: '/artist/create/producer', label: 'AI Producer Lab', icon: Sparkles },
  { href: '/artist/create/studio', label: 'Pro Studio', icon: Music4 },
  { href: '/artist/tracks', label: 'My Tracks', icon: Radio },
  { href: '/artist/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/artist/security', label: 'Security', icon: ShieldCheck },
  { href: '/artist/ai-tools', label: 'AI Enhancements', icon: Wand2 },
]

export function ArtistSidebar() {
  const pathname = usePathname()

  return (
    <aside id="tour-sidebar-security" className="hidden w-64 flex-col border-r border-border bg-card/40 p-4 md:flex">
      <span className="text-xs uppercase tracking-[0.2em] text-muted-foreground mb-6">
        Artist HQ
      </span>
      <nav className="space-y-2">
        {links.map((link) => {
          const Icon = link.icon
          const isActive = pathname === link.href
          return (
            <Link
              key={link.href}
              href={link.href}
              id={link.href === '/artist/security' ? 'tour-sidebar-security' : undefined}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2 text-sm transition-colors ${
                isActive
                  ? 'border-primary/50 bg-primary/10 text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground hover:border-border'
              }`}
            >
              <Icon className="h-4 w-4" />
              {link.label}
            </Link>
          )
        })}
      </nav>
    </aside>
  )
}

