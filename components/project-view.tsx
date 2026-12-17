'use client'

import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import type { Project } from '@/lib/content'
import { onIntroDone, prefersReducedMotion } from '@/lib/motion'
import { AutoVideo } from '@/components/auto-video'

gsap.registerPlugin(ScrollTrigger)

export function ProjectView({ project: p, next }: { project: Project; next: Project }) {
  const root = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = root.current
    if (!el || prefersReducedMotion()) return
    const ctx = gsap.context(() => {
      gsap.set('[data-pv-rise]', { yPercent: 105 })
      const off = onIntroDone(() => {
        gsap.to('[data-pv-rise]', { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.06 })
      })
      gsap.to('[data-pv-parallax]', {
        yPercent: -12,
        ease: 'none',
        scrollTrigger: { trigger: '[data-pv-parallax]', start: 'top bottom', end: 'bottom top', scrub: true },
      })
      return off
    }, el)
    return () => ctx.revert()
  }, [p.slug])

  return (
    <article ref={root} aria-labelledby="pv-title">
      <header className="px-gutter pb-10 pt-32">
        <Link href="/#work" className="meta text-muted-foreground hover:text-primary">
          ← All work
        </Link>
        <h1 id="pv-title" className="display mt-6 text-[clamp(4rem,18vw,19rem)]">
          <span className="line-mask">
            <span data-pv-rise className="block">
              {p.name}
            </span>
          </span>
        </h1>
        <dl className="mt-8 grid grid-cols-2 gap-6 border-t border-foreground/20 pt-4 md:grid-cols-12">
          <div className="col-span-2 md:col-span-5">
            <dt className="sr-only">Summary</dt>
            <dd className="line-mask">
              <span data-pv-rise className="display-wide block text-[clamp(1.25rem,2vw,1.75rem)]">
                {p.tagline}
              </span>
            </dd>
          </div>
          <div className="md:col-span-2 md:col-start-7">
            <dt className="meta text-muted-foreground">Date</dt>
            <dd className="meta">
              {p.month} {p.year}
            </dd>
          </div>
          <div className="md:col-span-2">
            <dt className="meta text-muted-foreground">Built with</dt>
            <dd className="meta">{p.skills.join(', ')}</dd>
          </div>
          <div className="md:col-span-2">
            <dt className="meta text-muted-foreground">Keywords</dt>
            <dd className="meta">{p.keywords.join(', ')}</dd>
          </div>
        </dl>
      </header>

      <div className="px-gutter">
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl bg-muted">
          {p.hero.type === 'video' ? (
            <AutoVideo
              src={p.hero.src}
              poster={p.hero.poster}
              alt={p.hero.alt}
              className="size-full object-cover"
            />
          ) : (
            <img src={p.hero.src} alt={p.hero.alt} className="absolute inset-0 size-full object-cover" />
          )}
        </div>
      </div>

      <section aria-label="Overview" className="grid gap-8 px-gutter py-[clamp(5rem,12vw,10rem)] md:grid-cols-12">
        <p className="meta text-muted-foreground md:col-span-3">Overview</p>
        <p className="display-wide text-pretty text-[clamp(1.5rem,3vw,3rem)] md:col-span-9">{p.description}</p>
      </section>

      <div className="grid gap-[var(--gutter)] px-gutter pb-[clamp(5rem,12vw,10rem)] md:grid-cols-12">
        <div className="overflow-hidden md:col-span-7 md:col-start-6">
          <div data-pv-parallax className="relative aspect-[4/5] w-full overflow-hidden rounded-2xl bg-muted">
            <img src={p.detail} alt={p.detailAlt} loading="lazy" className="absolute inset-0 size-full object-cover" />
          </div>
        </div>
      </div>

      <Link
        href={`/work/${next.slug}`}
        data-cursor="Next"
        className="group block border-t border-foreground/20 px-gutter py-16"
      >
        <span className="meta text-muted-foreground">Next project</span>
        <span className="display mt-4 flex items-end justify-between gap-6 text-[clamp(3.5rem,14vw,14rem)] transition-colors duration-500 group-hover:text-primary">
          {next.name}
          <span aria-hidden="true" className="text-[0.4em] transition-transform duration-700 ease-out-expo group-hover:translate-x-4">
            →
          </span>
        </span>
      </Link>
    </article>
  )
}
