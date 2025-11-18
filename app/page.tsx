import Link from 'next/link'
import { ArrowRight, Sparkles, ShieldCheck, Waves, Compass } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MainNav } from '@/components/layout/main-nav'

const pillars = [
  {
    title: 'Create',
    description: 'Generate full songs with AI prompts or dive into the advanced studio for multi-track control.',
    icon: Sparkles,
  },
  {
    title: 'Share',
    description: 'Publish tracks, gather tips, receive bookings, and grow a community without platform bias.',
    icon: Waves,
  },
  {
    title: 'Discover',
    description: 'Recommendation feeds highlight artists by mood, style, and engagement so the right ears find you.',
    icon: Compass,
  },
  {
    title: 'Protect',
    description: 'Audio fingerprinting and optional blockchain logging notify you of any unauthorized usage.',
    icon: ShieldCheck,
  },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <main>
      <section className="px-6 py-16 md:px-20 md:py-24 bg-gradient-to-br from-primary/10 via-background to-background border-b border-border">
        <div className="max-w-4xl space-y-6">
          <p className="text-sm uppercase tracking-widest text-muted-foreground">
            Melody Matrix · Create · Share · Discover
          </p>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight">
            Empower emerging artists with AI-driven creation, discovery, and secure ownership.
          </h1>
          <p className="text-lg text-muted-foreground max-w-3xl">
            Build production-ready tracks with smart prompts, refine them inside TuneForge Studio, and publish
            directly to a discovery feed that respects African genres and protects your work end-to-end.
          </p>
          <div className="flex flex-wrap gap-4">
            <Button asChild size="lg">
              <Link href="/artist">Enter Artist Dashboard</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/listener">Explore as Listener</Link>
            </Button>
          </div>
        </div>
      </section>

      <section className="px-6 py-12 md:px-20 md:py-20">
        <div className="grid gap-6 md:grid-cols-2">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-border bg-card/50 p-6 shadow-sm hover:shadow-md transition-shadow"
            >
              <pillar.icon className="w-10 h-10 text-primary mb-4" />
              <h3 className="text-xl font-semibold mb-2">{pillar.title}</h3>
              <p className="text-muted-foreground">{pillar.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="px-6 py-16 md:px-20 md:py-24 bg-secondary/20 border-t border-border">
        <div className="max-w-5xl">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6">
            <div>
              <h2 className="text-3xl font-semibold mb-3">Preview the advanced studio</h2>
              <p className="text-muted-foreground max-w-2xl">
                TuneForge Studio is ready for arranging, auditioning, and experimenting. Jump in now to map
                your next performance, then enhance it with AI mixing, mastering, and fingerprinting.
              </p>
            </div>
            <Button asChild className="gap-2" variant="secondary">
              <Link href="/artist/create/studio">
                Open TuneForge Studio
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>
      </main>
    </div>
  )
}
