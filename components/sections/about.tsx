'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { contact } from '@/lib/content'
import { prefersReducedMotion } from '@/lib/motion'
import { LocalTime } from '@/components/local-time'

gsap.registerPlugin(ScrollTrigger)

const stack = ['Next.js', 'React', 'Three.js', 'GSAP', 'Tailwind', 'Figma']

const aboutStickers = [
  { src: '/stickers/rose.webp', alt: 'Paper-torn cutout portrait of Shrey holding a white rose', width: 418, height: 640 },
  { src: '/stickers/smile.webp', alt: 'Paper-torn cutout portrait of Shrey smiling', width: 502, height: 640 },
  { src: '/stickers/hoodie.webp', alt: 'Paper-torn cutout portrait of Shrey in a graphic hoodie', width: 640, height: 471 },
]

export function About() {
  const root = useRef<HTMLElement>(null)
  const grid = useRef<HTMLDivElement>(null)
  const stickerRef = useRef<HTMLButtonElement>(null)
  const [stickerIdx, setStickerIdx] = useState(0)

  useEffect(() => {
    const el = root.current
    if (!el) return

    const g = grid.current
    const light = (e: PointerEvent) => {
      g?.querySelectorAll<HTMLElement>('.tile').forEach((t) => {
        const r = t.getBoundingClientRect()
        t.style.setProperty('--mx', `${e.clientX - r.left}px`)
        t.style.setProperty('--my', `${e.clientY - r.top}px`)
      })
    }
    g?.addEventListener('pointermove', light)

    if (prefersReducedMotion()) return () => g?.removeEventListener('pointermove', light)

    const ctx = gsap.context(() => {
      gsap.from('[data-about-line]', {
        yPercent: 100,
        duration: 1.3,
        ease: 'expo.out',
        stagger: 0.08,
        scrollTrigger: { trigger: el, start: 'top 70%' },
      })
      gsap.fromTo(
        '.tile',
        {
          y: 48,
          rotateX: -14,
          scale: 0.96,
          transformOrigin: '50% 100%',
        },
        {
          y: 0,
          rotateX: 0,
          scale: 1,
          ease: 'none',
          stagger: { each: 0.05, from: 'start' },
          scrollTrigger: {
            trigger: g,
            start: 'top 95%',
            end: 'top 35%',
            scrub: 0.6,
          },
        },
      )
      gsap.fromTo(
        '[data-about-sticker]',
        { yPercent: 22, rotate: -7 },
        { yPercent: -5, rotate: 4, ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } },
      )
      gsap.to('[data-about-big]', {
        xPercent: -18,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      })
    }, el)
    const cycleSticker = () => {
    const el = stickerRef.current
    if (!el || prefersReducedMotion()) {
      setStickerIdx((i) => (i + 1) % aboutStickers.length)
      return
    }
    gsap
      .timeline()
      .to(el, { scaleX: 1.08, scaleY: 0.88, duration: 0.13, ease: 'power2.in' })
      .add(() => setStickerIdx((i) => (i + 1) % aboutStickers.length))
      .to(el, { scaleX: 1, scaleY: 1, duration: 0.85, ease: 'elastic.out(1.08, 0.44)' })
  }

  const activeSticker = aboutStickers[stickerIdx]

  return () => {
      ctx.revert()
      g?.removeEventListener('pointermove', light)
    }
  }, [])

  const cycleSticker = () => {
    const el = stickerRef.current
    if (!el || prefersReducedMotion()) {
      setStickerIdx((i) => (i + 1) % aboutStickers.length)
      return
    }
    gsap
      .timeline()
      .to(el, { scaleX: 1.08, scaleY: 0.88, duration: 0.13, ease: 'power2.in' })
      .add(() => setStickerIdx((i) => (i + 1) % aboutStickers.length))
      .to(el, { scaleX: 1, scaleY: 1, duration: 0.85, ease: 'elastic.out(1.08, 0.44)' })
  }

  const activeSticker = aboutStickers[stickerIdx]

  return (
    <section ref={root} id="about" aria-labelledby="about-title" className="relative overflow-hidden bg-primary text-primary-foreground">
      <div className="px-gutter pb-16 pt-[clamp(5rem,12vw,10rem)]">
        <div className="grid gap-10 md:grid-cols-12">
          <p className="meta opacity-70 md:col-span-3">About me</p>
          <h2 id="about-title" className="display-wide text-[clamp(2rem,4.8vw,5rem)] md:col-span-9">
            <span className="line-mask"><span data-about-line className="block">Hello — I&apos;m Shrey.</span></span>
            <span className="line-mask"><span data-about-line className="block">I make the web feel</span></span>
            <span className="line-mask"><span data-about-line className="block">like something you hold.</span></span>
          </h2>
        </div>

        <div
          ref={grid}
          data-bento
          className="mt-16 grid auto-rows-[minmax(11rem,auto)] grid-cols-1 gap-3 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-4"
        >
          <article className="tile flex flex-col justify-between bg-primary-foreground/10 p-6 sm:col-span-2 lg:row-span-2">
            <p className="relative z-[3] max-w-[34ch] text-pretty text-lg leading-relaxed">
              A freelance designer and developer from Mumbai. I live where code meets craft — shaping identities,
              interfaces and interactive sites for brands that want people to stop scrolling and look.
            </p>
            <div className="relative z-[3] flex items-end justify-between gap-4">
              <p className="meta max-w-[22ch] opacity-70">Design and engineering under one roof. Nothing lost in the handoff.</p>
              <button
                ref={stickerRef}
                type="button"
                onClick={cycleSticker}
                data-about-sticker
                data-cursor="Swap"
                aria-label="Shrey's paper-torn photo sticker — tap to switch photo"
                className="relative -mb-6 -mr-2 w-40 shrink-0 origin-bottom cursor-pointer transition-transform duration-300 hover:scale-[1.03] md:w-52"
              >
                <img
                  src={activeSticker.src}
                  alt={activeSticker.alt}
                  width={activeSticker.width}
                  height={activeSticker.height}
                  draggable={false}
                  className="h-auto w-full select-none object-contain drop-shadow-[0_2px_2px_rgb(13_13_15/0.25)] drop-shadow-[0_20px_28px_rgb(0_0_0/0.36)]"
                />
              </button>
            </div>
          </article>

          <article className="tile flex flex-col justify-between bg-foreground p-6 text-background">
            <p className="meta relative z-[3] opacity-60">Right now in Mumbai</p>
            <LocalTime className="display relative z-[3] text-[clamp(3rem,5vw,4.5rem)] tabular-nums" />
          </article>

          <article className="tile flex flex-col justify-between bg-emerald p-6 text-ink">
            <p className="meta relative z-[3] opacity-75">Independent since</p>
            <p className="display relative z-[3] text-[clamp(4rem,7vw,6.5rem)]">2022</p>
          </article>

          <article className="tile flex flex-col justify-between gap-6 bg-primary-foreground/10 p-6 sm:col-span-2">
            <p className="meta relative z-[3] opacity-70">Daily toolkit</p>
            <ul className="relative z-[3] flex flex-wrap gap-2">
              {stack.map((s) => (
                <li key={s} className="rounded-full bg-primary-foreground/15 px-4 py-2 text-sm font-medium">
                  {s}
                </li>
              ))}
            </ul>
          </article>

          <article className="tile flex flex-col justify-between bg-lavender p-6 text-ink sm:col-span-2 lg:col-span-1">
            <p className="meta relative z-[3] opacity-75">Born</p>
            <p className="display-wide relative z-[3] text-3xl">30 Aug 2004</p>
          </article>

          <article className="tile flex flex-col justify-between bg-primary-foreground/10 p-6 sm:col-span-2 lg:col-span-1">
            <p className="meta relative z-[3] opacity-70">Works with</p>
            <p className="display-wide relative z-[3] text-3xl text-balance">Teams worldwide</p>
          </article>

          <a
            href={contact.resume}
            target="_blank"
            rel="noreferrer"
            className="tile group flex flex-col justify-between bg-primary-foreground/10 p-6 transition-colors duration-500 hover:bg-emerald hover:text-ink sm:col-span-2"
          >
            <p className="meta relative z-[3] opacity-70">Resume, PDF</p>
            <span className="display relative z-[3] flex items-end justify-between text-[clamp(2.5rem,4vw,4rem)]">
              Download
              <span aria-hidden="true" className="transition-transform duration-500 ease-out-expo group-hover:translate-y-2">
                ↓
              </span>
            </span>
          </a>
        </div>
      </div>
      <p
        data-about-big
        aria-hidden="true"
        className="display whitespace-nowrap pb-4 pl-gutter text-[clamp(6rem,22vw,22rem)] text-primary-foreground/15"
      >
        Design · Develop · Deliver · Design · Develop
      </p>
    </section>
  )
}
