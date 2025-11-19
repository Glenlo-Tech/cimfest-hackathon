'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Music3, Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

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
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 font-semibold">
          <Music3 className="h-6 w-6 text-primary" />
          Melody Matrix
        </Link>
        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm">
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
          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/listener">Listen</Link>
            </Button>
            <Button asChild>
              <Link href="/artist/create/prompt">Create</Link>
            </Button>
          </div>
          {/* Mobile menu */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" aria-label="Open menu">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right">
                <SheetHeader>
                  <SheetTitle className="flex items-center gap-2">
                    <Music3 className="h-5 w-5 text-primary" />
                    Melody Matrix
                  </SheetTitle>
                </SheetHeader>
                <div className="flex flex-col gap-4 p-4">
                  <nav className="flex flex-col gap-2 text-sm">
                    {navLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        className={`rounded-md px-3 py-2 ${
                          pathname === link.href ? 'bg-primary/10 text-primary' : 'text-foreground hover:bg-muted'
                        }`}
                      >
                        {link.label}
                      </Link>
                    ))}
                  </nav>
                  <div className="h-px bg-border my-2" />
                  <div className="flex flex-col gap-2">
                    <Button variant="outline" asChild>
                      <Link href="/listener">Listen</Link>
                    </Button>
                    <Button asChild>
                      <Link href="/artist/create/prompt">Create</Link>
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  )
}

