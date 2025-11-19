'use client'

import { motion } from 'framer-motion'

export default function AIMock() {
  return (
    <div className="absolute inset-0 p-4">
      <div className="rounded-xl border border-border/60 bg-background/70 p-3 backdrop-blur">
        <div className="flex items-center gap-2">
          <div className="h-8 flex-1 overflow-hidden rounded-md border border-border bg-input/60">
            <motion.div
              className="h-full w-full whitespace-nowrap px-3 text-xs leading-8 text-muted-foreground"
              animate={{ clipPath: ['inset(0 100% 0 0)', 'inset(0 0% 0 0)'] }}
              transition={{ duration: 2.2, repeat: Infinity, repeatType: 'reverse', ease: 'easeInOut' }}
            >
              Generate upbeat makossa groove with brass, bass and call‑and‑response vocals…
            </motion.div>
          </div>
          <motion.button
            className="rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground shadow"
            whileTap={{ scale: 0.96 }}
            whileHover={{ scale: 1.04 }}
          >Compose</motion.button>
        </div>
        <div className="mt-3 flex items-center gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="flex items-end gap-1 rounded-md border border-border/60 bg-card/60 px-3 py-2">
              {Array.from({ length: 8 }).map((__, j) => (
                <motion.div
                  key={j}
                  className="w-1 rounded-sm bg-primary/70"
                  animate={{ height: [4, 16, 8, 20, 6] }}
                  transition={{ duration: 1.6 + (j % 4) * 0.2, repeat: Infinity, ease: 'easeInOut', delay: (i + j) * 0.05 }}
                  style={{ height: 8 }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
