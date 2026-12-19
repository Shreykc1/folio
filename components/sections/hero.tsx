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
  const cutoutWrapRef = useRef<HTMLDivElement>(null)
  const cutoutRef = useRef<HTMLImageElement>(null)
  const textDepthRef = useRef<HTMLDivElement>(null)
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

    // Subtle pointer depth parallax on fine-pointer desktop (cutout moves with cursor, giant type drifts opposite)
    let pxRaf = 0
    let tx = 0
    let ty = 0
    let cx = 0
    let cy = 0
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches
    const tickParallax = () => {
      cx += (tx - cx) * 0.1
      cy += (ty - cy) * 0.1
      if (cutoutWrapRef.current) {
        cutoutWrapRef.current.style.transform = `translate3d(${(cx * 16).toFixed(2)}px, ${(cy * 7).toFixed(2)}px, 0)`
      }
      if (textDepthRef.current) {
        textDepthRef.current.style.transform = `translate3d(${(cx * -10).toFixed(2)}px, ${(cy * -4).toFixed(2)}px, 0)`
      }
      pxRaf = Math.abs(tx - cx) > 0.001 || Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(tickParallax) : 0
    }
    const onPointerMove = (e: PointerEvent) => {
      tx = e.clientX / Math.max(window.innerWidth, 1) - 0.5
      ty = e.clientY / Math.max(window.innerHeight, 1) - 0.5
      if (!pxRaf) pxRaf = requestAnimationFrame(tickParallax)
    }
    if (finePointer) {
      el.addEventListener('pointermove', onPointerMove, { passive: true })
    }

    let off: (() => void) | undefined
    const ctx = gsap.context(() => {
      const chars = el.querySelectorAll<HTMLElement>('[data-char]')
      const fades = el.querySelectorAll<HTMLElement>('[data-hero-fade]')

      // If returning from a subpage or hash link after preloader already finished, show Hero immediately
      if (!motionState.introDone && !window.location.hash) {
        gsap.set(sheet, { yPercent: 100 })
        gsap.set(wordmark, { autoAlpha: 0 })
        gsap.set(chars, { yPercent: 110 })
        gsap.set(cutout, { yPercent: 24, autoAlpha: 0, scale: 0.94 })
        gsap.set(fades, { autoAlpha: 0, y: 12 })

        off = onIntroDone(() => {
          const tl = gsap.timeline({ defaults: { ease: 'expo.inOut' } })
          tl.to(sheet, { yPercent: 0, duration: 0.9 })
            .set(wordmark, { autoAlpha: 1 }, 0.85)
            .to(chars, { yPercent: 0, duration: 1.05, ease: 'expo.out', stagger: { each: 0.022, from: 'start' } }, 0.28)
            .to(cutout, { yPercent: 0, autoAlpha: 1, scale: 1, duration: 1.0, ease: 'expo.out' }, 0.4)
            .to(fades, { autoAlpha: 1, y: 0, duration: 0.7, ease: 'expo.out', stagger: 0.045 }, 0.5)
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
      if (finePointer) el.removeEventListener('pointermove', onPointerMove)
      if (pxRaf) cancelAnimationFrame(pxRaf)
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
                className="btn-roll bg-ink py-1 pl-3.5 pr-1 text-xs font-medium text-bone hover:bg-primary md:text-sm"
              >
                <span className="btn-roll__label">
                  <span className="btn-roll__inner">
                    <span>Contact</span>
                    <span aria-hidden="true">Contact</span>
                  </span>
                </span>
                <span className="btn-roll__chip size-6 bg-bone text-ink" aria-hidden="true">
                  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </span>
              </Link>
            </div>

            {/* Centerpiece: Giant DESIGNER / DEVELOPER text BEHIND Shrey's centered paper-torn cutout */}
            <div className="relative flex min-h-0 flex-1 flex-col justify-start pt-8 sm:pt-10 md:justify-center md:pt-0">
              {/* Layer 1 (z-10): Giant display typography passing BEHIND the cutout */}
              <div ref={textDepthRef} className="relative z-10 will-change-transform">
                <h1
                  id="hero-title"
                  className="display select-none text-center text-[clamp(3.3rem,15.5vw,18rem)] leading-[0.84] tracking-[-0.04em] text-ink"
                >
                  <span className="sr-only">Shrey Chandpa - Designer and Developer</span>
                  <div ref={line1Ref} className="will-change-transform">
                    <Chars word="Designer" />
                  </div>
                  <div ref={line2Ref} className="mt-[0.04em] will-change-transform">
                    <Chars word="Developer" />
                  </div>
                </h1>

                {/* Mobile editorial sub-strip so top half feels composed rather than empty */}
                <p
                  data-hero-fade
                  className="meta mt-4 flex items-center justify-center gap-2 text-xs text-ink/55 md:hidden"
                >
                  <span className="size-1.5 rounded-full bg-emerald" aria-hidden="true" />
                  <span>Mumbai, IND · Booking Q1 2027</span>
                </p>
              </div>

              {/* Layer 2 (z-20): Shrey's actual paper-torn cutout centered IN FRONT of the text */}
              <div
                ref={cutoutWrapRef}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex h-[56%] items-end justify-center will-change-transform sm:h-[64%] md:h-[84%]"
              >
                <img
                  ref={cutoutRef}
                  src="/stickers/smile.webp"
                  alt="Paper-torn cutout portrait of Shrey Chandpa smiling"
                  width={502}
                  height={640}
                  draggable={false}
                  className="h-full max-h-[540px] w-auto select-none object-contain object-bottom drop-shadow-[0_2px_2px_rgb(13_13_15/0.22)] drop-shadow-[0_24px_34px_rgb(13_13_15/0.28)] will-change-transform"
                />
              </div>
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
