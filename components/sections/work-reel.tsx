'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { projects, type Media } from '@/lib/content'
import { prefersReducedMotion } from '@/lib/motion'
import { AutoVideo } from '@/components/auto-video'
import { WorkGL, WORK_GL_THEMES, type WorkGLTheme } from '@/components/motion/work-gl'

const THEME_KEYS: WorkGLTheme[] = ['emerald', 'cobalt', 'obsidian', 'lavender']

gsap.registerPlugin(ScrollTrigger)

const statStyles = [
  'bg-primary text-primary-foreground',
  'bg-lavender text-ink',
  'bg-bone text-ink',
] as const

function TileMedia({ media, eager, hoverScale }: { media: Media; eager?: boolean; hoverScale?: boolean }) {
  const cls = `size-full object-cover ${hoverScale ? 'transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]' : ''
    }`
  if (media.type === 'video') {
    return <AutoVideo src={media.src} poster={media.poster} alt={media.alt} className={cls} />
  }
  return (
    <img
      src={media.src}
      alt={media.alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={cls}
    />
  )
}

export function WorkReel() {
  const sectionRef = useRef<HTMLElement>(null)
  const [theme, setTheme] = useState<WorkGLTheme>('emerald')
  const activeTheme = WORK_GL_THEMES[theme]

  useEffect(() => {
    const el = sectionRef.current
    if (!el || prefersReducedMotion()) return

    const mm = gsap.matchMedia()

    mm.add('(min-width: 1px)', () => {
      gsap.from('[data-work-heading]', {
        yPercent: 105,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: el, start: 'top 75%' },
      })

      const cards = gsap.utils.toArray<HTMLElement>('[data-work-card]', el)
      cards.forEach((card) => {
        const tiles = card.querySelectorAll<HTMLElement>('[data-work-tile]')
        gsap.fromTo(
          tiles,
          { clipPath: 'inset(100% 0% 0% 0% round 16px)' },
          {
            clipPath: 'inset(0% 0% 0% 0% round 16px)',
            duration: 1.1,
            ease: 'expo.out',
            stagger: 0.07,
            scrollTrigger: { trigger: card, start: 'top 75%' },
          },
        )
      })
    })

    mm.add('(min-width: 768px)', () => {
      const cards = gsap.utils.toArray<HTMLElement>('[data-work-card]', el)
      cards.forEach((card, i) => {
        const nextCard = cards[i + 1]
        if (!nextCard) return
        const inner = card.querySelector<HTMLElement>('[data-work-inner]')
        if (!inner) return

        gsap
          .timeline({
            scrollTrigger: {
              trigger: nextCard,
              start: 'top bottom',
              end: 'top top',
              scrub: 0.5,
            },
          })
          .to(inner, { scale: 0.9, yPercent: -3, opacity: 0, ease: 'none' }, 0)
      })
    })

    return () => mm.revert()
  }, [])

  return (
    <section
      ref={sectionRef}
      id="work"
      aria-labelledby="work-title"
      className={`relative overflow-clip transition-colors duration-500 ${activeTheme.fallbackBg} ${activeTheme.isDark ? 'text-bone' : 'text-ink'}`}
    >
      <WorkGL trigger={sectionRef} theme={theme} />

      <header className="relative z-10 px-gutter pb-8 pt-[clamp(5rem,10vw,8rem)]">
        <h2
          id="work-title"
          className="display text-[clamp(4rem,13vw,13rem)] leading-[0.84] tracking-[-0.04em]"
        >
          <span className="line-mask">
            <span data-work-heading className="block text-white">
              Selected Work
            </span>
          </span>
        </h2>
      </header>

      <div className="relative z-10">
        {projects.map((p, i) => {
          const statStyle = statStyles[i % statStyles.length]
          const isLast = i === projects.length - 1
          return (
            <article
              key={p.slug}
              data-work-card
              style={{ zIndex: i + 1 }}
              className={`p-3 pb-6 md:sticky md:top-0 md:h-svh md:p-4 ${isLast ? '' : 'md:mb-[50svh]'}`}
            >
              <div data-work-inner className="relative h-full origin-top will-change-transform">
                <div className="grid h-full grid-cols-1 gap-3 md:grid-cols-12 md:grid-rows-6">
                  {/* 1. Hero tile */}
                  <div
                    data-work-tile
                    className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-ink md:col-span-8 md:row-span-4 md:aspect-auto"
                  >
                    <TileMedia media={p.hero} eager={i === 0} hoverScale />
                  </div>

                  {/* 2. Phone / Keywords tile */}
                  {p.phone ? (
                    <div
                      data-work-tile
                      className="group relative aspect-square overflow-hidden rounded-2xl bg-ink md:col-span-4 md:col-start-9 md:row-span-4 md:row-start-1 md:aspect-auto"
                    >
                      <TileMedia media={p.phone} eager={i === 0} hoverScale />
                    </div>
                  ) : (
                    <div
                      data-work-tile
                      className="relative flex flex-col justify-center gap-1 overflow-hidden rounded-2xl bg-lavender p-5 text-ink md:col-span-4 md:col-start-9 md:row-span-4 md:row-start-1"
                    >
                      <p className="meta mb-2 text-ink/65">Focus areas</p>
                      {p.keywords.map((kw) => (
                        <span
                          key={kw}
                          className="display block text-[clamp(2.5rem,4vw,4.5rem)] leading-[0.88] tracking-[-0.04em]"
                        >
                          {kw}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* 3. Info tile */}
                  <div
                    data-work-tile
                    className={`relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-ink p-5 text-bone md:col-span-4 md:col-start-1 md:row-span-2 md:row-start-5 ${activeTheme.isDark ? 'ring-1 ring-bone/15' : ''}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center rounded-2xl bg-emerald px-2.5 py-0.5 text-xs font-semibold tabular-nums text-ink">
                        {String(i + 1).padStart(2, '0')}
                      </span>
                      <span className="meta text-xs text-bone/60">
                        {p.month.slice(0, 3)} {p.year}
                      </span>
                    </div>

                    <div className="flex flex-col gap-2">
                      <h3 className="display text-[clamp(2rem,3.4vw,3.5rem)] leading-[0.9] tracking-[-0.04em]">
                        {p.name}
                      </h3>
                      <p className="line-clamp-2 text-sm leading-snug text-bone/70">{p.tagline}</p>

                      <div className="mt-1 flex flex-wrap items-center justify-between gap-2">
                        <ul className="flex flex-wrap gap-1.5">
                          {p.skills.map((skill) => (
                            <li
                              key={skill}
                              className="rounded-2xl border border-bone/15 px-2.5 py-0.5 text-xs font-medium text-bone/80"
                            >
                              {skill}
                            </li>
                          ))}
                        </ul>
                        <Link
                          href={`/work/${p.slug}`}
                          data-cursor="View"
                          className="meta shrink-0 text-xs font-semibold text-emerald transition-colors hover:text-lavender"
                        >
                          View case ↗
                        </Link>
                      </div>
                    </div>
                  </div>

                  {/* 4. Secondary / Description tile */}
                  {p.secondary ? (
                    <div
                      data-work-tile
                      className="group relative aspect-[16/10] overflow-hidden rounded-2xl bg-ink md:col-span-4 md:col-start-5 md:row-span-2 md:row-start-5 md:aspect-auto"
                    >
                      <TileMedia media={p.secondary} eager={i === 0} hoverScale />
                    </div>
                  ) : (
                    <div
                      data-work-tile
                      className="relative flex items-center overflow-hidden rounded-2xl bg-bone p-5 text-ink md:col-span-4 md:col-start-5 md:row-span-2 md:row-start-5"
                    >
                      <p className="text-pretty text-base leading-relaxed lg:text-lg">{p.description}</p>
                    </div>
                  )}

                  {/* 5. Stat tile */}
                  <div
                    data-work-tile
                    className={`relative flex flex-col justify-between gap-4 overflow-hidden rounded-2xl p-5 md:col-span-4 md:col-start-9 md:row-span-2 md:row-start-5 ${statStyle} ${theme === 'cobalt' && statStyle.includes('bg-primary') ? 'ring-1 ring-bone/20' : ''}`}
                  >
                    <p className="display text-[clamp(3rem,6vw,6rem)] leading-[0.86] tracking-[-0.04em]">
                      {p.stat.value}
                    </p>
                    <p className="meta max-w-[28ch] text-pretty opacity-85">{p.stat.label}</p>
                  </div>
                </div>
              </div>
            </article>
          )
        })}
        <div className="hidden md:block md:h-[50svh]" aria-hidden="true" />
      </div>

      {/* Live WebGL fluid palette switcher */}
      <div className="pointer-events-none sticky bottom-4 z-30 flex justify-center px-4 pb-4">
        <div
          role="group"
          aria-label="Switch Works background palette"
          className="pointer-events-auto flex flex-wrap items-center justify-center gap-1 rounded-full bg-ink/85 p-1.5 text-bone shadow-lg backdrop-blur-md ring-1 ring-bone/15"
        >
          {THEME_KEYS.map((key) => {
            const active = theme === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setTheme(key)}
                className={`rounded-full px-3 py-1.5 text-xs font-medium transition-colors ${
                  active ? 'bg-bone text-ink' : 'text-bone/75 hover:text-bone'
                }`}
              >
                {WORK_GL_THEMES[key].label}
              </button>
            )
          })}
        </div>
      </div>

      <div className="h-[10vh] md:hidden" aria-hidden="true" />
    </section>
  )
}
