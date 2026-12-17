'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/motion'

type AutoVideoProps = {
  src: string
  poster?: string
  alt: string
  className?: string
}

export function AutoVideo({ src, poster, alt, className }: AutoVideoProps) {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const v = ref.current
    if (!v) return

    v.muted = true
    v.defaultMuted = true

    if (prefersReducedMotion()) return

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            v.play().catch(() => {})
          } else {
            v.pause()
          }
        }
      },
      { threshold: 0.25 },
    )
    io.observe(v)

    return () => {
      io.disconnect()
      v.pause()
    }
  }, [src])

  return (
    <video
      ref={ref}
      muted
      playsInline
      loop
      preload="metadata"
      poster={poster}
      aria-label={alt}
      className={className}
    >
      <source src={src} type="video/mp4" />
    </video>
  )
}
