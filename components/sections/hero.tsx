'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { LocalTime } from '@/components/local-time'
import { motionState, onIntroDone, prefersReducedMotion } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger)

const LETTERS = 'SHREY CHANDPA'.split('')
const marqueeItems = [
  'Designer & Creative Developer',
  'Mobile Apps',
  'Next.js · Three.js · GSAP',
  'Web Development',
  'UI/UX Design',
  'Branding & Creative Coding',
  'Mumbai, India',
  'Dashboards',
]

function Chars({ word, className }: { word: string; className?: string }) {
  return (
    <span className={`line-mask ${className ?? ''}`} aria-hidden="true">
      <span className="flex justify-center tracking-[-0.02em]">
        {word.split('').map((c, i) => (
          <span key={i} data-char className="inline-block will-change-transform ">
            {c}
          </span>
        ))}
      </span>
    </span>
  )
}

export function Hero() {
  const root = useRef<HTMLElement>(null)
  const pinRef = useRef<HTMLDivElement>(null)
  const topBandRef = useRef<HTMLDivElement>(null)
  const wordmarkRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const cutoutRef = useRef<HTMLImageElement>(null)
  const line1Ref = useRef<HTMLDivElement>(null)
  const line2Ref = useRef<HTMLDivElement>(null)
  const miniBrandRef = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const el = root.current
    const pin = pinRef.current
    const topBand = topBandRef.current
    const wordmark = wordmarkRef.current
    const frame = frameRef.current
    const sheet = sheetRef.current
    const cutout = cutoutRef.current
    const line1 = line1Ref.current
    const line2 = line2Ref.current
    const miniBrand = miniBrandRef.current
    if (!el || !pin || !topBand || !wordmark || !frame || !sheet || !cutout || !line1 || !line2 || !miniBrand) return

    if (prefersReducedMotion()) return

    let off: (() => void) | undefined
    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll<HTMLElement>('[data-char]')
      const fades = el.querySelectorAll<HTMLElement>('[data-hero-fade]')

      // If returning from a subpage after preloader already finished, show Hero immediately
      if (!motionState.introDone) {
        gsap.set(sheet, { yPercent: 100 })
        gsap.set(wordmark, { autoAlpha: 0 })
        gsap.set(chars, { yPercent: 110 })
        gsap.set(cutout, { yPercent: 24, autoAlpha: 0, scale: 0.94 })
        gsap.set(fades, { autoAlpha: 0, y: 12 })

        off = onIntroDone(() => {
          const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } })
          tl.to(sheet, { yPercent: 0, duration: 1.0 })
            .set(wordmark, { autoAlpha: 1 }, 0.96)
            .to(chars, { yPercent: 0, duration: 1.15, ease: 'expo.out', stagger: { each: 0.025, from: 'start' } }, 0.35)
            .to(cutout, { yPercent: 0, autoAlpha: 1, scale: 1, duration: 1.1, ease: 'expo.out' }, 0.5)
            .to(fades, { autoAlpha: 1, y: 0, duration: 0.75, ease: 'expo.out', stagger: 0.05 }, 0.6)
        })
      }

      // On-scroll Awwwards expansion:
      // 1. Top black layer + giant SHREY CHANDPA dims & collapses away
      // 2. Left, right & bottom black side borders collapse to 0px so white hero takes full screen
      // 3. DESIGNER / DEVELOPER drift subtly behind Shrey's centered cutout for editorial depth
      const scrollTl = gsap.timeline({
        scrollTrigger: {
          trigger: pin,
          start: 'top top',
          end: '+=130%',
          pin: true,
          scrub: 0.65,
          anticipatePin: 1,
          invalidateOnRefresh: true,
        },
      })

      scrollTl
        .to(wordmark, { opacity: 0.25, yPercent: -12, duration: 0.45, ease: 'none' }, 0)
        .to(
          topBand,
          {
            height: 0,
            paddingTop: 0,
            paddingBottom: 0,
            duration: 0.6,
            ease: 'power2.inOut',
          },
          0.08,
        )
        .to(
          frame,
          {
            paddingLeft: 0,
            paddingRight: 0,
            paddingBottom: 0,
            duration: 0.6,
            ease: 'power2.inOut',
          },
          0.08,
        )
        .to(
          sheet,
          {
            borderRadius: 0,
            duration: 0.6,
            ease: 'power2.inOut',
          },
          0.08,
        )
        .to(
          miniBrand,
          {
            autoAlpha: 1,
            width: 'auto',
            marginRight: '1.25rem',
            duration: 0.35,
            ease: 'power2.out',
          },
          0.3,
        )
        // Editorial depth: text slides subtly behind the cutout while the cutout rises slightly
        .to(line1, { xPercent: -3.5, duration: 0.9, ease: 'none' }, 0.1)
        .to(line2, { xPercent: 3.5, duration: 0.9, ease: 'none' }, 0.1)
        .to(cutout, { scale: 1.07, yPercent: -2, duration: 0.9, ease: 'power1.out' }, 0.1)
    }, el)

    return () => {
      off?.()
      ctx.revert()
    }
  }, [])

  return (
    <section ref={root} id="hero" aria-labelledby="hero-title" className="relative bg-ink text-bone">
      {/* Pinned full-viewport stage: black top band + black side borders + white center hero */}
      <div ref={pinRef} className="relative flex h-svh w-full flex-col overflow-hidden bg-ink">
        {/* Top black layer with giant edge-to-edge SHREY CHANDPA wordmark */}
        <div ref={topBandRef} className="relative z-10 shrink-0 overflow-hidden bg-ink px-3 pb-3 pt-3 md:px-4 md:pb-4 md:pt-4">
          <div
            ref={wordmarkRef}
            aria-hidden="true"
            className="display flex w-full select-none items-center justify-center text-[clamp(2.6rem,11.6vw,15rem)] leading-none tracking-[-0.04em] text-bone will-change-transform"
          >
            {LETTERS.map((char, i) =>
              char === ' ' ? (
                <span key={i} className="inline-block w-[0.22em] shrink-0" />
              ) : (
                <span key={i} className="inline-block leading-none">
                  {char}
                </span>
              ),
            )}
          </div>
        </div>

        {/* Black side borders framing the white center hero sheet */}
        <div ref={frameRef} className="relative flex min-h-0 flex-1 flex-col bg-ink px-3 pb-3 md:px-4 md:pb-4">
          {/* White center hero panel that rises in after preloader & expands to full screen on scroll */}
          <div
            ref={sheetRef}
            className="relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-3xl bg-[#F7F7F5] px-4 pb-4 pt-4 text-ink will-change-transform md:px-7 md:pb-6 md:pt-5"
          >
            {/* Top navigation bar inside the white hero */}
            <div className="relative z-30 flex items-center justify-between gap-4">
              <div data-hero-fade className="flex items-center">
                <span
                  ref={miniBrandRef}
                  className="display inline-block w-0 overflow-hidden whitespace-nowrap py-0.5 pr-1 text-sm leading-normal tracking-[-0.02em] opacity-0 md:text-base"
                >
                  SHREY CHANDPA
                </span>
                <nav aria-label="Hero navigation" className="flex items-center gap-4 text-xs font-medium md:gap-6 md:text-sm">
                  <Link href="#work" className="group relative inline-block">
                    Work
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-out-expo group-hover:origin-left group-hover:scale-x-100" />
                  </Link>
                  <Link href="#services" className="group relative inline-block">
                    Services
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-out-expo group-hover:origin-left group-hover:scale-x-100" />
                  </Link>
                  <Link href="#about" className="group relative inline-block">
                    About
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-out-expo group-hover:origin-left group-hover:scale-x-100" />
                  </Link>
                </nav>
              </div>

              <div data-hero-fade className="hidden items-center gap-2 text-xs font-medium md:flex md:text-sm">
                <span className="tabular-nums text-ink/45">
                  <LocalTime />
                </span>
                <span>Mumbai, IND</span>
              </div>

              <Link
                data-hero-fade
                href="#contact"
                className="text-xs font-medium transition-opacity hover:opacity-60 md:text-sm"
              >
                Contact
              </Link>
            </div>

            {/* Centerpiece: Giant DESIGNER / DEVELOPER text BEHIND Shrey's centered paper-torn cutout */}
            <div className="relative flex min-h-0 flex-1 flex-col justify-center">
              {/* Layer 1 (z-10): Giant display typography passing BEHIND the cutout */}
              <h1
                id="hero-title"
                className="display relative z-10 select-none text-center text-[clamp(3.6rem,15.5vw,18rem)] leading-[0.84] tracking-[-0.04em] text-ink"
              >
                <span className="sr-only">Shrey Chandpa - Designer and Developer</span>
                <div ref={line1Ref} className="will-change-transform">
                  <Chars word="Designer" />
                </div>
                <div ref={line2Ref} className="mt-[0.04em] will-change-transform">
                  <Chars word="Developer" />
                </div>
              </h1>

              {/* Layer 2 (z-20): Shrey's actual paper-torn cutout centered IN FRONT of the text */}
              <img
                ref={cutoutRef}
                src="/stickers/smile.webp"
                alt="Paper-torn cutout portrait of Shrey Chandpa smiling"
                width={502}
                height={640}
                draggable={false}
                className="pointer-events-none absolute bottom-0 left-1/2 z-20 h-[76%] max-h-[540px] w-auto -translate-x-1/2 select-none object-contain object-bottom drop-shadow-[0_2px_2px_rgb(13_13_15/0.22)] drop-shadow-[0_24px_34px_rgb(13_13_15/0.28)] will-change-transform md:h-[84%]"
              />
            </div>

            {/* Bottom tall Newake marquee featuring Shrey's disciplines & availability */}
            <div
              data-hero-fade
              aria-label="Disciplines and availability"
              className="relative z-30 -mx-4 -mb-4 overflow-hidden border-t border-ink/15 bg-ink py-5 text-bone md:-mx-7 md:-mb-6 md:py-7"
            >
              <div className="marquee-track flex w-max items-center">
                {[0, 1].map((k) => (
                  <div key={k} className="flex shrink-0 items-center">
                    {marqueeItems.map((item, idx) => (
                      <span
                        key={item}
                        className="display flex items-center gap-7 pr-7 text-[clamp(1.6rem,3.4vw,3.25rem)] leading-none tracking-[-0.03em] md:gap-10 md:pr-10"
                      >
                        <span>{item}</span>
                        <span
                          aria-hidden="true"
                          className={
                            idx % 3 === 0
                              ? 'text-primary'
                              : idx % 3 === 1
                                ? 'text-emerald'
                                : 'text-lavender'
                          }
                        >
                          ✦
                        </span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
