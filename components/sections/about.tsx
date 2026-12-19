'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { contact } from '@/lib/content'
import { prefersReducedMotion } from '@/lib/motion'
import { LocalTime } from '@/components/local-time'

gsap.registerPlugin(ScrollTrigger)

const stack = [
  {
    name: 'Next.js',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="10" fill="#0D0D0F" />
        <path
          d="M8.6 16.4V8.2l8.9 11.1M15.4 8.2v5.1"
          stroke="#FFFFFF"
          strokeWidth="1.65"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'React',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill="#149ECA" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="#149ECA" strokeWidth="1.6" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          transform="rotate(60 12 12)"
          stroke="#149ECA"
          strokeWidth="1.6"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          transform="rotate(120 12 12)"
          stroke="#149ECA"
          strokeWidth="1.6"
        />
      </svg>
    ),
  },
  {
    name: 'Three.js',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
        <path
          d="M4.2 4.5 19.8 9.1 9.1 19.8 4.2 4.5Z"
          stroke="#0D0D0F"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="m6.8 12.1 5.3-5.3 2.5 7.8-7.8-2.5Z"
          stroke="#0D0D0F"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    ),
  },
  {
    name: 'GSAP',
    icon: (
      <svg viewBox="0 0 36 24" className="h-4 w-7" fill="#00A83E" aria-hidden="true">
        <path d="M5.4 17.6c-2.6 0-4.2-1.8-3.7-4.8l.3-1.6C2.5 8.1 4.8 6.4 7.5 6.4c2.2 0 3.7 1.1 3.7 3h-2c0-.9-.7-1.4-1.8-1.4-1.6 0-2.9 1-3.3 3.2l-.3 1.5c-.4 2 .4 3.2 2 3.2 1.3 0 2.3-.7 2.6-2l.1-.6H6.2l.3-1.6h4.4l-.8 4.2c-.6 1.1-2.2 1.7-4.7 1.7Zm9.8 0c-2 0-3.4-.9-3.4-2.5h1.9c0 .7.7 1 1.7 1 1 0 1.7-.4 1.8-1.1.1-.6-.3-1-1.4-1.3l-.9-.2c-1.7-.4-2.5-1.2-2.2-2.7.3-1.7 1.8-2.7 3.8-2.7 1.9 0 3.2.9 3.1 2.4h-1.9c0-.6-.6-.9-1.4-.9-.9 0-1.5.4-1.6 1-.1.6.3.9 1.3 1.2l1 .2c1.8.4 2.5 1.3 2.2 2.8-.4 1.7-2 2.8-4.1 2.8Zm4.8-.2L24 6.6h2.1l.9 10.8h-2l-.2-2.3h-3.1l-.9 2.3H20Zm2.3-3.9h2.2l-.3-4.1-1.9 4.1Zm6.4 3.9 2-10.8h3.4c1.9 0 3 1 2.6 2.9l-.1.6c-.4 1.9-1.8 2.9-3.8 2.9h-1.6l-.8 4.4h-1.7Zm2.8-6h1.4c1 0 1.7-.5 1.9-1.5v-.4c.2-.9-.2-1.4-1.2-1.4h-1.5l-.6 3.3Z" />
      </svg>
    ),
  },
  {
    name: 'Tailwind CSS',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" fill="#0EA5E9" aria-hidden="true">
        <path d="M12 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C15.61 7.15 14.47 6 12 6Zm-5 6c-2.67 0-4.33 1.33-5 4 1-1.33 2.17-1.83 3.5-1.5.76.19 1.31.74 1.91 1.35.98 1 2.12 2.15 4.59 2.15 2.67 0 4.33-1.33 5-4-1 1.33-2.17 1.83-3.5 1.5-.76-.19-1.31-.74-1.91-1.35C10.61 13.15 9.47 12 7 12Z" />
      </svg>
    ),
  },
  {
    name: 'Figma',
    icon: (
      <svg viewBox="0 0 24 24" className="size-6" fill="none" aria-hidden="true">
        <path d="M9 12a3 3 0 0 1 0-6h3v6H9Z" fill="#F24E1E" />
        <path d="M12 6h3a3 3 0 1 1 0 6h-3V6Z" fill="#FF7262" />
        <path d="M9 12h3v6H9a3 3 0 0 1 0-6Z" fill="#A259FF" />
        <circle cx="15" cy="15" r="3" fill="#1ABCFE" />
        <path d="M9 18h3v3a3 3 0 1 1-3-3Z" fill="#0ACF83" />
      </svg>
    ),
  },
]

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
    <section
      ref={root}
      id="about"
      aria-labelledby="about-title"
      className="relative z-10 -mt-10 overflow-hidden rounded-t-[2rem] bg-primary text-primary-foreground md:rounded-t-[3rem]"
    >
      <div className="px-gutter pb-16 pt-[clamp(5.5rem,12vw,10rem)]">
        <div className="grid gap-10 md:grid-cols-12">
          <p className="meta text-[11px] uppercase tracking-[0.16em] opacity-70 md:col-span-3">04 / About me</p>
          <h2 id="about-title" className="display-wide text-[clamp(2rem,4.8vw,5rem)] md:col-span-9">
            <span className="line-mask"><span data-about-line className="block">Hello - I&apos;m Shrey.</span></span>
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
              A designer and developer from Mumbai. I live where code meets craft — shaping identities,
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
            <p className="meta relative z-[3] opacity-75">Working since</p>
            <p className="display relative z-[3] text-[clamp(4rem,7vw,6.5rem)]">2022</p>
          </article>

          <article className="tile flex flex-col justify-between gap-6 bg-primary-foreground/10 p-6 sm:col-span-2">
            <p className="meta relative z-[3] opacity-70">Daily toolkit</p>
            <ul className="group/stack relative z-[3] flex items-center py-1">
              {stack.map((s) => (
                <li
                  key={s.name}
                  title={s.name}
                  aria-label={s.name}
                  className="-ml-2 flex size-12 items-center justify-center rounded-full bg-[#F7F7F5] shadow-md ring-2 ring-primary transition-all duration-500 ease-out-expo first:ml-0 group-hover/stack:ml-2.5 first:group-hover/stack:ml-0 hover:z-10 hover:-translate-y-1 hover:scale-110"
                >
                  {s.icon}
                  <span className="sr-only">{s.name}</span>
                </li>
              ))}
            </ul>
          </article>

          <article className="tile flex flex-col justify-between bg-lavender p-6 text-ink sm:col-span-2 lg:col-span-1">
            <p className="meta relative z-[3] opacity-75">Born</p>
            <p className="display-wide relative z-[3] text-3xl">30 Aug 2004</p>
          </article>

          <a
            href="https://restaverse.com"
            target="_blank"
            rel="noreferrer"
            className="tile group flex flex-col justify-between bg-primary-foreground/10 p-6 transition-colors duration-500 hover:bg-primary-foreground/20 sm:col-span-2 lg:col-span-1"
          >
            <p className="meta relative z-[3] opacity-70">Currently works with</p>
            <span className="display-wide relative z-[3] flex items-end justify-between gap-2 text-3xl text-balance">
              <span>Restaverse</span>
              <span
                aria-hidden="true"
                className="text-xl transition-transform duration-500 ease-out-expo group-hover:translate-x-1 group-hover:-translate-y-1"
              >
                ↗
              </span>
            </span>
          </a>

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
