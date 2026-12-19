'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { INTRO_EVENT, motionState, prefersReducedMotion } from '@/lib/motion'

const LETTERS = 'SHREY CHANDPA'.split('')

function finish() {
  motionState.introDone = true
  window.dispatchEvent(new Event(INTRO_EVENT))
}

export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const wordmark = useRef<HTMLDivElement>(null)
  const count = useRef<HTMLSpanElement>(null)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const el = root.current
    const wm = wordmark.current
    if (!el || !wm) return

    if (prefersReducedMotion() || window.location.hash) {
      setGone(true)
      finish()
      return
    }

    motionState.lenis?.stop()
    window.scrollTo(0, 0)

    const counter = { v: 0 }
    const ctx = gsap.context(() => {
      // Calculate exact vertical offset from top-band resting position to viewport center
      const rect = wm.getBoundingClientRect()
      const centerOffset = Math.max(0, window.innerHeight / 2 - (rect.top + rect.height / 2))

      gsap.set(wm, { y: centerOffset })

      // Position each rolling letter strip inside its 4-copy reel (each copy = 25% height)
      const strips = gsap.utils.toArray<HTMLElement>('[data-pl-strip]')
      strips.forEach((strip, i) => {
        const startSlot = i % 2 === 0 ? -75 : -58
        gsap.set(strip, { yPercent: startSlot })
      })

      const tl = gsap.timeline({
        onComplete: () => {
          setGone(true)
          motionState.lenis?.start()
        },
      })

      // 1. Top metadata fades in subtly
      tl.fromTo(
        '[data-pl-meta]',
        { yPercent: 100, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 0.5, ease: 'expo.out', stagger: 0.04 },
        0,
      )

      // 2. Counter runs 0% -> 100% while vertical letter reels lock into place left-to-right
      tl.to(
        counter,
        {
          v: 100,
          duration: 1.0,
          ease: 'power2.inOut',
          onUpdate: () => {
            if (count.current) count.current.textContent = `${Math.round(counter.v)}%`
          },
        },
        0.04,
      )

      tl.to(
        strips,
        {
          yPercent: 0,
          duration: 0.92,
          ease: 'expo.inOut',
          stagger: { each: 0.032, from: 'start' },
        },
        0.06,
      )

      // 3. Hold briefly at 100%, then lift top meta out
      tl.to(
        '[data-pl-meta]',
        { yPercent: -120, autoAlpha: 0, duration: 0.35, ease: 'expo.in', stagger: 0.025 },
        '+=0.08',
      )

      // 4. Fire introDone so Hero's white sheet rises synchronously as wordmark glides to top black band
      tl.add(finish, '<+=0.08')

      // 5. Glide SHREY CHANDPA cleanly from center to the exact top black band
      tl.to(wm, { y: 0, duration: 0.85, ease: 'expo.inOut' }, '<')

      // 6. Reveal the rising white hero sheet beneath by lifting the lower black curtain
      tl.to('[data-pl-curtain]', { yPercent: 100, duration: 0.85, ease: 'expo.inOut' }, '<')

      // 7. Quick invisible dissolve once parked identically over Hero's top black band
      tl.to(el, { autoAlpha: 0, duration: 0.14, ease: 'none' }, '>-0.03')
    }, el)

    return () => {
      ctx.revert()
      motionState.lenis?.start()
    }
  }, [])

  if (gone) return null

  return (
    <div
      ref={root}
      aria-hidden="true"
      className="fixed inset-0 z-[100] overflow-hidden bg-transparent text-bone"
    >
      {/* Full black backdrop that opens smoothly as the white hero sheet rises underneath */}
      <div data-pl-curtain className="pointer-events-none absolute inset-0 bg-ink" />

      {/* Top 3-column metadata row */}
      <div className="relative z-10 grid grid-cols-3 items-start px-3 pt-4 text-xs font-medium leading-tight tracking-[-0.01em] md:px-5 md:pt-5 md:text-sm">
        <div className="overflow-hidden">
          <p data-pl-meta className="text-bone/90">
            Creative Developer
            <br />
            <span className="text-bone/60">Design &amp; Engineering</span>
          </p>
        </div>
        <div className="overflow-hidden text-center">
          <p data-pl-meta className="text-bone/90">
            Mumbai
            <br />
            <span className="text-bone/60">India</span>
          </p>
        </div>
        <div className="overflow-hidden text-right">
          <p data-pl-meta className="tabular-nums text-bone/90">
            Loading
            <br />
            <span ref={count} className="text-bone/60">
              0%
            </span>
          </p>
        </div>
      </div>

      {/* Giant architectural wordmark positioned identically to Hero's top black band */}
      <div
        ref={wordmark}
        className="pointer-events-none absolute inset-x-0 top-0 z-20 px-3 pt-3 md:px-4 md:pt-4"
      >
        <div className="display flex w-full select-none items-center justify-center text-[clamp(2.6rem,11.6vw,15rem)] leading-none tracking-[-0.04em] text-bone">
          {LETTERS.map((char, i) =>
            char === ' ' ? (
              <span key={i} className="inline-block w-[0.22em] shrink-0" />
            ) : (
              <span key={i} className="relative inline-block h-[1em] overflow-hidden align-top">
                <span data-pl-strip className="flex flex-col will-change-transform">
                  <span className="block h-[1em] leading-none">{char}</span>
                  <span className="block h-[1em] leading-none" aria-hidden="true">
                    {char}
                  </span>
                  <span className="block h-[1em] leading-none" aria-hidden="true">
                    {char}
                  </span>
                  <span className="block h-[1em] leading-none" aria-hidden="true">
                    {char}
                  </span>
                </span>
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  )
}
