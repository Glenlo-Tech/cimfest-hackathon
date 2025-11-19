'use client'

import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'

export default function ParallaxBlobs() {
  const ref = useRef<HTMLDivElement | null>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -150])
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 200])
  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.1])

  return (
    <div ref={ref} className="pointer-events-none absolute inset-0 -z-10">
      <motion.div style={{ y: y1, scale }} className="absolute -left-1/4 top-1/3 h-[60vmax] w-[60vmax] rounded-full bg-primary/20 blur-3xl" />
      <motion.div style={{ y: y2, scale }} className="absolute -right-1/4 -top-1/4 h-[60vmax] w-[60vmax] rounded-full bg-accent/20 blur-3xl" />
    </div>
  )
}
