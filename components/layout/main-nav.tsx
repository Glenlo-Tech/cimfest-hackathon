'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Music3 } from 'lucide-react'
import { Button } from '@/components/ui/button'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/artist', label: 'Dashboard' },
  { href: '/listener', label: 'Listener' },
  { href: '/explore', label: 'Explore' },
]

export function MainNav() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Music3 className="h-6 w-6 text-primary" />
          Melody Matrix
        </Link>
        <nav className="flex items-center gap-6 text-sm">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`transition-colors ${
                pathname === link.href ? 'text-primary font-medium' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Button variant="ghost" asChild>
            <Link href="/listener">Listen</Link>
          </Button>
          <Button asChild>
            <Link href="/artist/create/prompt">Create</Link>
          </Button>
        </div>
      </div>
    </header>
  )
}

