import Link from 'next/link'
import { ArrowRight, Sparkles, ShieldCheck, Waves, Compass, Headphones, Mic2, SlidersHorizontal, Music4, Star, Flame, MapPin } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { MainNav } from '@/components/layout/main-nav'

const featuresCreate = [
  { icon: Sparkles, title: 'Prompt-to-Music Generator' },
  { icon: SlidersHorizontal, title: 'Producer Mode' },
  { icon: Music4, title: 'Auto BPM + Key' },
  { icon: Headphones, title: 'Smart Continuation' },
]

const featuresShare = [
  { icon: Mic2, title: 'Artist Profile & Portfolio' },
  { icon: Waves, title: 'Tips & Payments' },
  { icon: ArrowRight, title: 'Event Booking' },
  { icon: Compass, title: 'Social Share Cards' },
]

const discoverFilters = ['Afrobeat', 'Amapiano', 'Makossa', 'Soul', 'Hip-Hop', 'Reggae']

export default function Home() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <MainNav />
      <main>
      <section className="relative overflow-hidden px-6 py-20 md:px-20 md:py-28 bg-gradient-to-b from-background via-[#0b0b0c] to-background border-b border-border">
        <div className="pointer-events-none absolute inset-0 -z-10 opacity-40">
          <div className="absolute -left-1/4 top-1/3 h-[60vmax] w-[60vmax] rounded-full bg-primary/20 blur-3xl" />
          <div className="absolute -right-1/4 -top-1/4 h-[60vmax] w-[60vmax] rounded-full bg-accent/20 blur-3xl" />
        </div>
        <div className="mx-auto grid max-w-6xl items-center gap-10 md:grid-cols-2">
          <div className="space-y-6">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Create · Share · Discover</p>
            <h1 className="text-4xl md:text-6xl font-extrabold leading-tight">
              Create. Share. Discover.
              <br />
              <span className="bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">The Future of African Music</span>
              <br />Starts Here.
            </h1>
            <p className="text-lg text-muted-foreground">
              Generate studio-quality music with AI, protect it with fingerprinting, share with fans, and get discovered globally.
            </p>
            <div className="flex flex-wrap gap-4">
              <Button asChild size="lg" className="gap-2">
                <Link href="/artist/create/prompt">Start Creating <ArrowRight className="h-4 w-4" /></Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="gap-2">
                <Link href="/artist">Listen to Samples</Link>
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="relative aspect-square w-full overflow-hidden rounded-3xl border border-border/50 bg-card/50 shadow-xl">
              <div className="absolute inset-0">
                <svg className="h-full w-full" viewBox="0 0 1200 600" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="waveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="hsl(var(--primary))" />
                      <stop offset="100%" stopColor="hsl(var(--accent))" />
                    </linearGradient>
                  </defs>
                  <g>
                    {Array.from({ length: 24 }).map((_, i) => (
                      <path key={i} fill="none" stroke="url(#waveGrad)" strokeOpacity={(0.15 + (i % 6) * 0.1).toFixed(2)} strokeWidth="2"
                        d={`M0 ${300 + Math.sin(i) * 40} C 200 ${260 + Math.cos(i) * 60}, 400 ${340 - Math.sin(i) * 60}, 600 ${300 + Math.cos(i) * 50} S 1000 ${260 + Math.sin(i) * 60}, 1200 ${300 + Math.cos(i) * 40}`}
                      >
                        <animate attributeName="d" dur={`${8 + (i % 6)}s`} repeatCount="indefinite"
                          values="
                          M0 300 C 200 260, 400 340, 600 300 S 1000 260, 1200 300;
                          M0 310 C 200 340, 400 260, 600 305 S 1000 340, 1200 290;
                          M0 295 C 200 280, 400 320, 600 295 S 1000 280, 1200 305;
                          M0 300 C 200 260, 400 340, 600 300 S 1000 260, 1200 300
                          " />
                      </path>
                    ))}
                  </g>
                </svg>
              </div>
              <div className="absolute inset-x-6 bottom-6 space-y-2 rounded-xl border border-border/50 bg-background/70 p-4 backdrop-blur">
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>AI Waveform Preview</span>
                  <span>Real‑time Rendering</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded bg-muted">
                  <div className="h-full w-1/3 animate-[progress_3s_linear_infinite] bg-gradient-to-r from-primary to-accent" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="create" className="px-6 py-16 md:px-20 md:py-24">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center">
          <div className="relative order-2 md:order-1">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/60 bg-card/60 shadow-md">
              <div className="absolute inset-0 grid place-items-center text-muted-foreground">
                <div className="rounded-xl border border-border/60 bg-background/60 px-4 py-2 text-xs">AI Interface Mock</div>
              </div>
            </div>
          </div>
          <div className="space-y-5 order-1 md:order-2">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Create</p>
            <h2 className="text-3xl font-bold">Create with AI‑Powered Music Tools</h2>
            <p className="text-muted-foreground">Turn your ideas into high‑quality songs using our advanced AI engine. Generate beats, vocals, and full tracks through a simple prompt or the advanced producer interface.</p>
            <div className="grid grid-cols-2 gap-3">
              {featuresCreate.map((f) => (
                <div key={f.title} className="flex items-center gap-2 rounded-xl border border-border/60 bg-card/50 p-3">
                  <f.icon className="h-4 w-4 text-primary" />
                  <span className="text-sm">{f.title}</span>
                </div>
              ))}
            </div>
            <Button asChild className="mt-2">
              <Link href="/artist/create/studio">Try the Music Studio</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="share" className="px-6 py-16 md:px-20 md:py-24 bg-secondary/10 border-t border-border">
        <div className="mx-auto max-w-6xl">
          <div className="space-y-3 text-center">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Share</p>
            <h2 className="text-3xl font-bold">Share Your Sound. Build Your Audience.</h2>
            <p className="mx-auto max-w-3xl text-muted-foreground">Upload or generate tracks, showcase your style, and grow your brand. Fans can listen, like, share, tip, and book you directly from your profile.</p>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 md:grid-cols-4">
            {featuresShare.map((f) => (
              <div key={f.title} className="rounded-2xl border border-border/60 bg-card/60 p-4 text-center">
                <f.icon className="mx-auto h-6 w-6 text-primary" />
                <p className="mt-2 text-sm font-medium">{f.title}</p>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <Button asChild variant="secondary">
              <Link href="/artist">Build Your Profile</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="discover" className="px-6 py-16 md:px-20 md:py-24">
        <div className="mx-auto max-w-6xl space-y-6">
          <div className="text-center space-y-3">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Discover</p>
            <h2 className="text-3xl font-bold">Discover Rising African Artists.</h2>
            <p className="mx-auto max-w-3xl text-muted-foreground">Explore fresh sounds from Cameroon and across Africa. Curated feeds powered by AI recommendations and community votes.</p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {discoverFilters.map((g) => (
              <button key={g} className="rounded-full border border-border/60 bg-card/40 px-3 py-1 text-xs hover:bg-card">{g}</button>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="group relative overflow-hidden rounded-2xl border border-border/60 bg-card/60">
                <div className="relative aspect-square w-full">
                  <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-accent/10" />
                </div>
                <div className="flex items-center justify-between p-3">
                  <div>
                    <p className="text-sm font-semibold">Track #{i + 1}</p>
                    <p className="text-xs text-muted-foreground flex items-center gap-1"><Flame className="h-3 w-3" /> Trending</p>
                  </div>
                  <Button size="sm" variant="outline">Play</Button>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center">
            <Button asChild>
              <Link href="/artist">Start Exploring</Link>
            </Button>
          </div>
        </div>
      </section>

      <section id="protect" className="relative px-6 py-16 md:px-20 md:py-24 bg-gradient-to-b from-[#0b0b0c] via-background to-background border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-2 md:items-center">
          <div className="order-2 md:order-1 space-y-5">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Protection</p>
            <h2 className="text-3xl font-bold">Your Music. Protected.</h2>
            <p className="text-muted-foreground">Every track is automatically fingerprinted and registered with blockchain‑backed proof of ownership. Get notified when your music is used anywhere.</p>
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-xl border border-border/60 bg-card/50 p-3 text-sm flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> Audio Fingerprinting</div>
              <div className="rounded-xl border border-border/60 bg-card/50 p-3 text-sm flex items-center gap-2"><Link href="#" className="pointer-events-none text-primary">⛓</Link> Blockchain Certificate</div>
              <div className="rounded-xl border border-border/60 bg-card/50 p-3 text-sm flex items-center gap-2"><MapPin className="h-4 w-4 text-primary" /> Usage Tracking</div>
              <div className="rounded-xl border border-border/60 bg-card/50 p-3 text-sm flex items-center gap-2"><Star className="h-4 w-4 text-primary" /> Ownership Dashboard</div>
            </div>
          </div>
          <div className="relative order-1 md:order-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border/60 bg-card/60 shadow-md">
              <div className="absolute inset-0 grid place-items-center">
                <ShieldCheck className="h-16 w-16 text-primary" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="px-6 py-10 md:px-20 border-t border-border">
        <div className="mx-auto grid max-w-6xl gap-6 md:grid-cols-4">
          <div className="space-y-2">
            <p className="text-sm uppercase tracking-widest text-muted-foreground">Create · Share · Discover</p>
            <p className="text-sm text-muted-foreground">AI tools for African music creators.</p>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Product</p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li><Link href="/artist/create/prompt">Create</Link></li>
              <li><Link href="/artist">Share</Link></li>
              <li><Link href="/artist">Discover</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Company</p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li><Link href="#">Pricing</Link></li>
              <li><Link href="#">About</Link></li>
              <li><Link href="#">Help Center</Link></li>
            </ul>
          </div>
          <div>
            <p className="mb-2 text-sm font-semibold">Legal</p>
            <ul className="space-y-1 text-sm text-muted-foreground">
              <li><Link href="#">Terms</Link></li>
              <li><Link href="#">Privacy</Link></li>
            </ul>
          </div>
        </div>
      </footer>
      </main>
    </div>
  )
}
