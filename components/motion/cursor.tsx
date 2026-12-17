'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'

export function Cursor() {
  const ref = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(pointer: fine)').matches) return

    const x = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'expo.out' })
    const y = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'expo.out' })
    const dot = el.querySelector('[data-cursor-dot]')
    gsap.set(dot, { scale: 0.3 })
    let active: Element | null = null

    const onMove = (e: PointerEvent) => {
      x(e.clientX)
      y(e.clientY)
      const target = (e.target as Element | null)?.closest('[data-cursor]') ?? null
      if (target === active) return
      active = target
      if (target && label.current) {
        label.current.textContent = target.getAttribute('data-cursor')
        gsap.to(dot, { scale: 1, autoAlpha: 1, duration: 0.5, ease: 'expo.out' })
      } else {
        gsap.to(dot, { scale: 0.3, autoAlpha: 0, duration: 0.35, ease: 'expo.out' })
      }
    }
    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <div ref={ref} aria-hidden="true" className="pointer-events-none fixed left-0 top-0 z-[60] hidden [@media(pointer:fine)]:block">
      <div className="-translate-x-1/2 -translate-y-1/2">
        <div data-cursor-dot className="invisible flex size-24 items-center justify-center rounded-full bg-primary text-primary-foreground opacity-0">
          <span ref={label} className="meta" />
        </div>
      </div>
    </div>
  )
}
