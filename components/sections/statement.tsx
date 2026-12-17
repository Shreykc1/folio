'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { prefersReducedMotion } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger)

const text =
  'Websites are very similar to storytelling. They tell a story through images, colours and fonts — and it is my responsibility to craft the best story possible.'
const highlight = new Set(['storytelling.', 'images,', 'colours', 'fonts'])

export function Statement() {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '[data-word]',
        { opacity: 0.12 },
        {
          opacity: 1,
          ease: 'none',
          stagger: 0.1,
          scrollTrigger: { trigger: '[data-words]', start: 'top 80%', end: 'bottom 45%', scrub: 0.6 },
        },
      )
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} aria-labelledby="statement-label" className="px-gutter py-[clamp(6rem,18vw,16rem)]">
      <div className="grid gap-8 md:grid-cols-12">
        <p id="statement-label" className="meta text-muted-foreground md:col-span-3">
          (Approach)
        </p>
        <p data-words className="display-wide text-pretty text-[clamp(1.9rem,4.6vw,4.75rem)] md:col-span-9">
          {text.split(' ').map((w, i) => (
            <span key={i} data-word className={highlight.has(w) ? 'text-primary' : undefined}>
              {w}{' '}
            </span>
          ))}
        </p>
      </div>
    </section>
  )
}
