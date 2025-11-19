'use client'

import { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'

export default function HeroWave() {
  const [count, setCount] = useState(60)
  useEffect(() => {
    const update = () => setCount(typeof window !== 'undefined' && window.innerWidth < 640 ? 28 : 60)
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [])

  const bars = useMemo(() => Array.from({ length: count }), [count])

  return (
    <div className="absolute inset-0 grid place-items-center">
      <div className="flex items-end gap-1">
        {bars.map((_, i) => (
          <motion.div
            key={i}
            className="w-1 rounded-sm"
            style={{ background: 'linear-gradient(180deg, hsl(var(--primary)), hsl(var(--accent)))' }}
            animate={{ scaleY: [0.45, 1.0, 0.6, 0.9, 0.5] }}
            transition={{ duration: 2 + (i % 10) * 0.06, repeat: Infinity, ease: 'easeInOut', delay: i * 0.02 }}
          />
        ))}
      </div>
    </div>
  )
}
