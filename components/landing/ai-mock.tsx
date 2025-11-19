'use client'
import { motion, AnimatePresence } from 'framer-motion'
import { useState, useEffect } from 'react'

export default function AIMock() {
  const [isGenerating, setIsGenerating] = useState(false)
  const [showResults, setShowResults] = useState(false)

  useEffect(() => {
    // Auto-cycle the animation
    const cycle = setInterval(() => {
      setIsGenerating(true)
      setTimeout(() => {
        setShowResults(true)
      }, 2200)
      setTimeout(() => {
        setShowResults(false)
        setIsGenerating(false)
      }, 5000)
    }, 7000)
    
    return () => clearInterval(cycle)
  }, [])

  const genres = [
    'upbeat makossa groove with brass, bass and call‑and‑response vocals',
    'soulful afrobeat with layered percussion and smooth guitar riffs',
    'energetic amapiano with deep basslines and rhythmic piano chords'
  ]
  
  const [currentPrompt, setCurrentPrompt] = useState(0)
  
  useEffect(() => {
    const promptCycle = setInterval(() => {
      setCurrentPrompt((p) => (p + 1) % genres.length)
    }, 7000)
    return () => clearInterval(promptCycle)
  }, [])

  return (
    <div className="absolute inset-0 p-4">
      <motion.div 
        className="rounded-xl border border-border/60 bg-background/70 p-3 backdrop-blur-sm shadow-2xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
      >
        <div className="flex items-center gap-2">
          <div className="relative h-8 flex-1 overflow-hidden rounded-md border border-border bg-input/60">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentPrompt}
                className="absolute inset-0 whitespace-nowrap px-3 text-xs leading-8 text-muted-foreground"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.4 }}
              >
                {genres[currentPrompt]}
              </motion.div>
            </AnimatePresence>
            
            {/* Typing cursor effect */}
            <motion.div
              className="absolute right-3 top-1/2 h-4 w-0.5 -translate-y-1/2 bg-primary"
              animate={{ opacity: [0, 1, 1, 0] }}
              transition={{ duration: 0.8, repeat: Infinity, repeatDelay: 0.2 }}
            />
          </div>
          
          <motion.button
            className="relative rounded-md bg-primary px-3 py-2 text-xs font-medium text-primary-foreground shadow-lg"
            whileTap={{ scale: 0.95 }}
            whileHover={{ scale: 1.02 }}
            animate={isGenerating ? { 
              boxShadow: [
                '0 0 0 0 hsl(var(--primary) / 0.7)',
                '0 0 0 8px hsl(var(--primary) / 0)',
              ]
            } : {}}
            transition={{ duration: 1.5, repeat: isGenerating ? Infinity : 0 }}
          >
            {isGenerating ? (
              <motion.span
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-1.5"
              >
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  className="inline-block h-3 w-3 rounded-full border-2 border-primary-foreground/30 border-t-primary-foreground"
                />
                Creating
              </motion.span>
            ) : 'Compose'}
          </motion.button>
        </div>
        
        <div className="mt-3 flex items-center gap-3">
          <AnimatePresence>
            {(showResults ? [0, 1, 2, 3] : []).map((i) => (
              <motion.div 
                key={i} 
                className="relative flex items-end gap-1 rounded-md border border-border/60 bg-card/60 px-3 py-2 shadow-sm"
                initial={{ opacity: 0, scale: 0.8, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.8, y: -20 }}
                transition={{ 
                  duration: 0.4, 
                  delay: i * 0.1,
                  type: 'spring',
                  stiffness: 300,
                  damping: 20
                }}
                whileHover={{ 
                  scale: 1.05, 
                  borderColor: 'hsl(var(--primary) / 0.6)',
                  transition: { duration: 0.2 }
                }}
              >
                {/* Glowing effect on hover */}
                <motion.div
                  className="absolute inset-0 rounded-md bg-primary/5"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                />
                
                {Array.from({ length: 8 }).map((__, j) => (
                  <motion.div
                    key={j}
                    className="relative z-10 w-1 rounded-sm bg-gradient-to-t from-primary/70 to-primary"
                    animate={{ 
                      height: [4, 16, 8, 20, 6],
                      opacity: [0.6, 1, 0.7, 1, 0.6]
                    }}
                    transition={{ 
                      duration: 1.6 + (j % 4) * 0.2, 
                      repeat: Infinity, 
                      ease: 'easeInOut', 
                      delay: (i + j) * 0.05 
                    }}
                    style={{ height: 8 }}
                  />
                ))}
                
                {/* Small play icon appears on hover */}
                <motion.div
                  className="absolute inset-0 grid place-items-center"
                  initial={{ opacity: 0 }}
                  whileHover={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/90 text-[8px] text-primary-foreground shadow-lg">
                    ▶
                  </div>
                </motion.div>
              </motion.div>
            ))}
          </AnimatePresence>
          
          {/* Empty state with subtle animation when no results */}
          {!showResults && (
            <motion.div
              className="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground/60"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
            >
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40"
              />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.3 }}
                className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40"
              />
              <motion.div
                animate={{ scale: [1, 1.2, 1] }}
                transition={{ duration: 2, repeat: Infinity, delay: 0.6 }}
                className="h-1.5 w-1.5 rounded-full bg-muted-foreground/40"
              />
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  )
}