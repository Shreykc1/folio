'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { INTRO_EVENT, motionState, prefersReducedMotion } from '@/lib/motion'

const LETTERS = 'SHREY CHANDPA'.split('')
const WORDS = ['Design', 'Develop', 'Deliver'] as const

function finish() {
  if (motionState.introDone) return
  motionState.introDone = true
  window.dispatchEvent(new Event(INTRO_EVENT))
}

export function Preloader() {
  const root = useRef<HTMLDivElement>(null)
  const wordmark = useRef<HTMLDivElement>(null)
  const countRef = useRef<HTMLSpanElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const wordRef = useRef<HTMLSpanElement>(null)
  const [gone, setGone] = useState(false)

  useEffect(() => {
    const el = root.current
    const wm = wordmark.current
    const countEl = countRef.current
    const barEl = barRef.current
    const wordEl = wordRef.current
    if (!el || !wm || !countEl || !barEl || !wordEl) return

    if (motionState.introDone || prefersReducedMotion() || window.location.hash) {
      setGone(true)
      finish()
      return
    }

    motionState.lenis?.stop()
    window.scrollTo(0, 0)

    let cancelled = false
    let ctx: gsap.Context | null = null
    let wordTimer: number | null = null

    const run = () => {
      if (cancelled) return

      ctx = gsap.context(() => {
        // Measure exact offset from Hero's top-band resting position to viewport center
        const rect = wm.getBoundingClientRect()
        const centerOffset = Math.max(0, window.innerHeight / 2 - (rect.top + rect.height / 2))
        gsap.set(wm, { y: centerOffset })

        const wmLetters = gsap.utils.toArray<HTMLElement>('[data-pl-char]', wm)
        gsap.set(wmLetters, { yPercent: 115 })

        // Cycle discipline word cleanly during the count-up (MotionSites Technique #13)
        let wordIdx = 0
        const swapWord = (next: string) => {
          gsap
            .timeline()
            .to(wordEl, { y: -14, autoAlpha: 0, duration: 0.18, ease: 'power2.in' })
            .add(() => {
              wordEl.textContent = next
            })
            .fromTo(wordEl, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, ease: 'expo.out' })
        }

        wordTimer = window.setInterval(() => {
          wordIdx += 1
          if (wordIdx < WORDS.length) {
            swapWord(WORDS[wordIdx])
          } else if (wordTimer !== null) {
            window.clearInterval(wordTimer)
            wordTimer = null
          }
        }, 680)

        const counter = { p: 0 }
        const tl = gsap.timeline({
          onComplete: () => {
            if (wordTimer !== null) {
              window.clearInterval(wordTimer)
              wordTimer = null
            }
            setGone(true)
            motionState.lenis?.start()
          },
        })

        // 1. Subtle chrome entrance (eyebrow, cycling word, bottom-right 000 counter)
        tl.fromTo(
          '[data-pl-chrome]',
          { y: 12, autoAlpha: 0 },
          { y: 0, autoAlpha: 1, duration: 0.55, ease: 'expo.out', stagger: 0.05 },
          0,
        )

        // 2. Ease-out-cubic 000 -> 100 counter + hairline gradient progress bar (~2.1s)
        tl.to(
          counter,
          {
            p: 1,
            duration: 2.05,
            ease: 'power2.out',
            onUpdate: () => {
              const val = Math.round(counter.p * 100)
              countEl.textContent = String(val).padStart(3, '0')
              barEl.style.transform = `scaleX(${counter.p.toFixed(4)})`
            },
          },
          0.05,
        )

        // 3. As count nears 100, clear the cycling word and pull up the exact SHREY CHANDPA wordmark
        tl.to(
          '[data-pl-word-wrap]',
          { y: -18, autoAlpha: 0, duration: 0.3, ease: 'power2.in' },
          1.82,
        )

        tl.to(
          wmLetters,
          {
            yPercent: 0,
            duration: 0.65,
            ease: 'expo.out',
            stagger: { each: 0.022, from: 'start' },
          },
          1.9,
        )

        // 4. Brief crisp hold at 100, then clear loader chrome (~2.5s total load)
        tl.to(
          '[data-pl-chrome]',
          { y: -14, autoAlpha: 0, duration: 0.32, ease: 'power2.in', stagger: 0.02 },
          2.42,
        )
        tl.to('[data-pl-bar-wrap]', { autoAlpha: 0, duration: 0.25, ease: 'none' }, 2.45)

        // 5. Synchronized 0.9s expo.inOut handoff with Hero's rising white sheet
        tl.add(finish, 2.52)
        tl.to(wm, { y: 0, duration: 0.9, ease: 'expo.inOut' }, 2.52)
        tl.to('[data-pl-curtain]', { yPercent: -100, duration: 0.9, ease: 'expo.inOut' }, 2.52)

        // 6. Dissolve invisibly only after Hero's real wordmark is already visible underneath (zero blink)
        tl.to(el, { autoAlpha: 0, duration: 0.12, ease: 'none' }, 3.42)
      }, el)
    }

    // Wait briefly for Newake & PP Mori so counter/wordmark never flash in a system fallback font
    const fontGate = document.fonts ? document.fonts.ready : Promise.resolve()
    const timeout = new Promise<void>((res) => window.setTimeout(res, 500))
    Promise.race([fontGate, timeout]).then(run)

    return () => {
      cancelled = true
      if (wordTimer !== null) window.clearInterval(wordTimer)
      ctx?.revert()
      motionState.lenis?.start()
    }
  }, [])

  if (gone) return null

  return (
    <div
      ref={root}
      role="status"
      aria-label="Loading portfolio"
      className="fixed inset-0 z-[100] overflow-hidden bg-transparent text-bone"
    >
      {/* Solid ink backdrop that sweeps cleanly upward as Hero rises beneath */}
      <div data-pl-curtain className="pointer-events-none absolute inset-0 bg-ink" />

      {/* Top-left editorial eyebrow */}
      <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-center justify-between px-gutter pt-6 md:pt-8">
        <span
          data-pl-chrome
          className="text-[11px] font-medium uppercase tracking-[0.24em] text-bone/55"
        >
          Shrey Chandpa · Portfolio
        </span>
        <span
          data-pl-chrome
          className="hidden text-[11px] font-medium uppercase tracking-[0.24em] text-bone/45 sm:inline"
        >
          Mumbai, IND
        </span>
      </div>

      {/* Centered cycling discipline word (exits cleanly right before wordmark rises) */}
      <div
        data-pl-word-wrap
        className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center"
      >
        <span
          ref={wordRef}
          data-pl-chrome
          className="display-wide text-[clamp(1.75rem,4vw,3.5rem)] tracking-[-0.03em] text-bone/75 will-change-transform"
        >
          {WORDS[0]}
        </span>
      </div>

      {/* Exact Hero-matched architectural wordmark that glides cleanly to y=0 */}
      <div
        ref={wordmark}
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-20 px-3 pt-3 md:px-4 md:pt-4"
      >
        <div className="display flex w-full select-none items-center justify-center text-[clamp(2.6rem,11.6vw,15rem)] leading-none tracking-[-0.04em] text-bone">
          {LETTERS.map((char, i) =>
            char === ' ' ? (
              <span key={i} className="inline-block w-[0.22em] shrink-0" />
            ) : (
              <span key={i} className="inline-block overflow-hidden py-[0.04em] -my-[0.04em]">
                <span data-pl-char className="inline-block leading-none will-change-transform">
                  {char}
                </span>
              </span>
            ),
          )}
        </div>
      </div>

      {/* Bottom-left caption + giant bottom-right 000 -> 100 tabular display counter */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between px-gutter pb-8 md:pb-10">
        <span
          data-pl-chrome
          className="text-[11px] font-medium uppercase tracking-[0.22em] text-bone/45"
        >
          Design × Engineering
        </span>
        <span
          ref={countRef}
          data-pl-chrome
          className="display text-[clamp(3.75rem,11vw,9.5rem)] leading-[0.82] tracking-[-0.04em] tabular-nums text-bone"
        >
          000
        </span>
      </div>

      {/* Signature 3px hairline progress bar with cobalt -> emerald glow */}
      <div
        data-pl-bar-wrap
        className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-bone/10"
      >
        <div
          ref={barRef}
          style={{ transform: 'scaleX(0)' }}
          className="h-full w-full origin-left bg-gradient-to-r from-primary to-emerald shadow-[0_0_12px_rgba(1,84,204,0.5)] will-change-transform"
        />
      </div>
    </div>
  )
}
