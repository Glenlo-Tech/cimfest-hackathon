'use client'

import { TuneForgeStudio } from '@/components/tuneforge-studio'

export default function TuneForgeStudioPage() {
  return (
    <div className="space-y-4">
      {/* Sticky mobile subheader */}
      <div className="md:hidden sticky -top-px z-10 border-b border-border/60 bg-background/90 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Create</p>
            <h2 className="text-base font-semibold">Pro Studio</h2>
          </div>
          <span className="text-[10px] rounded-full border px-2 py-1 text-muted-foreground">Cameroon</span>
        </div>
      </div>
      <div className="-mx-4 sm:mx-0">
        <TuneForgeStudio />
      </div>
    </div>
  )
}

