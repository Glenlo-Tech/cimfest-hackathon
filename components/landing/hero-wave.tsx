'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'

export default function HeroWave() {
  const [count, setCount] = useState(60)
  const [phase, setPhase] = useState(0)
  
  useEffect(() => {
    const update = () => setCount(typeof window !== 'undefined' && window.innerWidth < 640 ? 28 : 60)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  useEffect(() => {
    const interval = setInterval(() => {
      setPhase((p) => (p + 1) % 3)
    }, 3000)
    return () => clearInterval(interval)
  }, [])

  const bars = useMemo(() => Array.from({ length: count }), [count])

  const getBarAnimation = (i: number) => {
    const position = i / count
    
    // Phase 0: Creation - bars grow from center outward (AI generating)
    if (phase === 0) {
      const distanceFromCenter = Math.abs(position - 0.5)
      return {
        scaleY: [0.2, 0.95, 0.5, 0.85, 0.4],
        opacity: [0.4, 1, 0.7, 1, 0.6],
        delay: distanceFromCenter * 0.8,
        duration: 2.5
      }
    }
    
    // Phase 1: Protection - synchronized pulse (fingerprinting/scanning)
    if (phase === 1) {
      return {
        scaleY: [0.5, 1, 0.5, 1, 0.5],
        opacity: [0.6, 1, 0.6, 1, 0.6],
        delay: i * 0.015,
        duration: 2.2
      }
    }
    
    // Phase 2: Discovery - wave ripple effect (sharing/global reach)
    const wavePosition = (i / count) * Math.PI * 2
    return {
      scaleY: [
        0.4 + Math.sin(wavePosition) * 0.2,
        0.9 + Math.sin(wavePosition + Math.PI / 2) * 0.3,
        0.5 + Math.sin(wavePosition + Math.PI) * 0.25,
        0.85 + Math.sin(wavePosition + Math.PI * 1.5) * 0.3,
        0.45 + Math.sin(wavePosition + Math.PI * 2) * 0.2
      ],
      opacity: [0.5, 1, 0.7, 1, 0.6],
      delay: (i % 20) * 0.05,
      duration: 2.8
    }
  }

  return (
    <div className="absolute inset-0 grid place-items-end overflow-hidden z-50 pointer-events-none">
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/10" />
      <div className="flex w-full justify-center items-end gap-[4px] md:gap-1.5 px-4 pb-6">
        {bars.map((_, i) => {
          const animation = getBarAnimation(i)
          return (
            <motion.div
              key={i}
              className="w-[5px] md:w-[7px] rounded-sm filter drop-shadow-[0_2px_8px_rgba(255,255,255,0.45)] ring-1 ring-white/30"
              style={{ 
                // TEMP: solid high-contrast white to guarantee visibility
                background: '#ffffff',
                backgroundColor: '#ffffff',
                height: '200px',
                // Taller on larger screens
                // @ts-expect-error - non-tailwind responsive height is applied via media query below
                '--md-height': '160px',
                transformOrigin: 'bottom',
                opacity: 1
              }}
              animate={{ 
                scaleY: animation.scaleY
              }}
              transition={{ 
                duration: animation.duration,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: animation.delay
              }}
            />
          )
        })}
      </div>
    </div>
  )
}