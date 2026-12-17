'use client'

import { useEffect } from 'react'
import { usePathname } from 'next/navigation'
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motionState, prefersReducedMotion } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger)

export function SmoothScroll() {
  const pathname = usePathname()

  useEffect(() => {
    if (prefersReducedMotion()) return

    const lenis = new Lenis({
      lerp: 0.1,
      anchors: { offset: 0 },
      autoRaf: false,
    })
    motionState.lenis = lenis

    lenis.on('scroll', (l: Lenis) => {
      motionState.velocity = l.velocity
      ScrollTrigger.update()
    })

    const tick = (time: number) => lenis.raf(time * 1000)
    gsap.ticker.add(tick)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(tick)
      lenis.destroy()
      motionState.lenis = null
      motionState.velocity = 0
    }
  }, [])

  useEffect(() => {
    if (window.location.hash) return
    motionState.lenis?.scrollTo(0, { immediate: true })
    window.scrollTo(0, 0)
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [pathname])

  return null
}
