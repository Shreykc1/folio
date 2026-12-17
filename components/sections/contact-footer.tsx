'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { contact } from '@/lib/content'
import { motionState, prefersReducedMotion } from '@/lib/motion'
import { LocalTime } from '../local-time'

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
    <footer ref={root} id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-ink text-bone">
      <div data-cta-inner className="flex min-h-svh flex-col justify-between px-gutter pb-6 pt-28">
        <div className="grid gap-6 md:grid-cols-12">
          <p className="meta text-ink-muted md:col-span-3">Say hello</p>
          <p className="max-w-[44ch] text-pretty leading-relaxed text-ink-muted md:col-span-5">
            Have a story worth telling? Tell me about the project, the timeline and the feeling you&apos;re after — I
            reply within a day.
          </p>
        </div>

        <div className="py-12">
          <h2 id="contact-title" className="display text-[clamp(4rem,17vw,18rem)]">
            <span className="line-mask"><span data-cta-line className="block">Let&apos;s work</span></span>
            <span className="line-mask"><span data-cta-line className="block text-primary">together</span></span>
          </h2>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <Magnetic>
              <a
                href={`mailto:${contact.email}?subject=New%20project`}
                className="group relative flex size-36 items-center justify-center overflow-hidden rounded-full bg-primary text-primary-foreground md:size-44"
              >
                <span className="meta relative z-10 text-center transition-colors duration-500 group-hover:text-ink">
                  Start a<br />project
                </span>
                <span className="absolute inset-0 translate-y-full rounded-full bg-emerald transition-transform duration-700 ease-out-expo group-hover:translate-y-0" />
              </a>
            </Magnetic>
            <div className="flex flex-col gap-2">
              <button
                type="button"
                onClick={copy}
                className="display-wide text-left text-[clamp(1.25rem,2.6vw,2.25rem)] underline decoration-bone/30 decoration-1 underline-offset-8 transition-colors hover:decoration-primary"
              >
                {contact.email}
              </button>
              <span className="meta text-ink-muted" aria-live="polite">
                {copied ? 'Copied to clipboard' : 'Click to copy'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 border-t border-bone/15 pt-6 md:grid-cols-12">
          <div className="md:col-span-3">
            <p className="meta text-ink-muted">Local time</p>
            <LocalTime className="meta" />
          </div>
          <div className="md:col-span-3">
            <p className="meta text-ink-muted">Phone</p>
            <a href={contact.phoneHref} className="meta hover:text-primary">
              {contact.phone}
            </a>
          </div>
          <nav aria-label="Social" className="col-span-2 md:col-span-4">
            <p className="meta text-ink-muted">Elsewhere</p>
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
            <p className="meta text-ink-muted">© 2026 Shrey Chandpa</p>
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
