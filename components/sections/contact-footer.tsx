'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { contact } from '@/lib/content'
import { motionState, prefersReducedMotion } from '@/lib/motion'
import { LocalTime } from '../local-time'
import { FooterStickers } from './footer-stickers'

gsap.registerPlugin(ScrollTrigger)

function Magnetic({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const el = ref.current
    if (!el || !window.matchMedia('(pointer: fine)').matches || prefersReducedMotion()) return
    const x = gsap.quickTo(el, 'x', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
    const y = gsap.quickTo(el, 'y', { duration: 0.8, ease: 'elastic.out(1, 0.4)' })
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      x((e.clientX - (r.left + r.width / 2)) * 0.35)
      y((e.clientY - (r.top + r.height / 2)) * 0.35)
    }
    const leave = () => {
      x(0)
      y(0)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])
  return (
    <div ref={ref} className="inline-block">
      {children}
    </div>
  )
}

export function ContactFooter() {
  const root = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.from('[data-cta-line]', {
        yPercent: 105,
        duration: 1.4,
        ease: 'expo.out',
        stagger: 0.1,
        scrollTrigger: { trigger: el, start: 'top 65%' },
      })
      gsap.from('[data-cta-inner]', {
        yPercent: -30,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'top top', scrub: true },
      })
    }, el)
    return () => ctx.revert()
  }, [])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(contact.email)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${contact.email}`
    }
  }

  return (
    <footer
      ref={root}
      id="contact"
      aria-labelledby="contact-title"
      className="relative z-10 -mt-10 overflow-hidden rounded-t-[2rem] bg-[#F7F7F5] text-ink md:rounded-t-[3rem]"
    >
      <div data-cta-inner className="relative flex min-h-svh flex-col justify-between gap-10 px-gutter pb-6 pt-20 md:pt-28">
        {/* Top editorial CTA split */}
        <div className="relative z-10 grid items-end gap-10 md:grid-cols-12">
          <div className="md:col-span-7">
            <p className="meta mb-4 text-[11px] uppercase tracking-[0.16em] text-muted-foreground">05 / Say hello</p>
            <h2 id="contact-title" className="display text-[clamp(3.4rem,9.5vw,9.5rem)] leading-[0.86]">
              <span className="line-mask"><span data-cta-line className="block">Let&apos;s work</span></span>
              <span className="line-mask"><span data-cta-line className="block text-primary">together</span></span>
            </h2>
          </div>

          <div className="flex flex-col gap-7 md:col-span-5">
            <p className="max-w-[42ch] text-pretty leading-relaxed text-muted-foreground">
              Have a story worth telling? Tell me about the project, the timeline and the feeling you&apos;re after — I
              reply within a day.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <Magnetic>
                <a
                  href={`mailto:${contact.email}?subject=New%20project`}
                  className="group relative flex size-28 items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground md:size-32"
                >
                  <span className="meta relative z-10 text-center text-xs transition-colors duration-500 group-hover:text-ink md:text-sm">
                    Start a<br />project
                  </span>
                  <span className="absolute inset-0 translate-y-full rounded-full bg-emerald transition-transform duration-700 ease-out-expo group-hover:translate-y-0" />
                </a>
              </Magnetic>
              <div className="flex flex-col gap-1.5">
                <button
                  type="button"
                  onClick={copy}
                  className="display-wide text-left text-[clamp(1.1rem,2vw,1.75rem)] underline decoration-ink/30 decoration-1 underline-offset-8 transition-colors hover:decoration-primary"
                >
                  {contact.email}
                </button>
                <span className="meta text-xs text-muted-foreground" aria-live="polite">
                  {copied ? 'Copied to clipboard' : 'Click to copy'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Open landing zone for the album sticker pile */}
        <div aria-hidden="true" className="pointer-events-none h-[260px] sm:h-[320px] md:h-[360px]" />

        {/* Full-footer draggable & bouncy album stickers */}
        <FooterStickers />

        {/* Bottom colophon bar */}
        <div className="relative z-10 grid grid-cols-2 gap-6 border-t border-ink/15 pt-6 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="meta text-muted-foreground">Local time</p>
            <LocalTime className="meta" />
          </div>
          <div className="md:col-span-3">
            <p className="meta text-muted-foreground">Phone</p>
            <a href={contact.phoneHref} className="meta hover:text-primary">
              {contact.phone}
            </a>
          </div>
          <nav aria-label="Social" className="col-span-2 md:col-span-4">
            <p className="meta text-muted-foreground">Elsewhere</p>
            <ul className="flex flex-wrap gap-x-5 gap-y-1">
              {contact.socials.map((s) => (
                <li key={s.name}>
                  <a href={s.href} target="_blank" rel="noreferrer" className="meta hover:text-primary">
                    {s.name}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="col-span-2 flex items-end justify-between md:col-span-2 md:flex-col md:items-end">
            <p className="meta text-muted-foreground">© 2026 Shrey Chandpa</p>
            <button
              type="button"
              className="meta hover:text-primary"
              onClick={() =>
                motionState.lenis
                  ? motionState.lenis.scrollTo(0, { duration: 2 })
                  : window.scrollTo({ top: 0, behavior: 'smooth' })
              }
            >
              Back to top ↑
            </button>
          </div>
        </div>
      </div>
    </footer>
  )
}
