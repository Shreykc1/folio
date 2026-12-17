'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { services } from '@/lib/content'
import { prefersReducedMotion } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger)

export function Services() {
  const root = useRef<HTMLElement>(null)
  const float = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)

  useEffect(() => {
    const el = root.current
    const fl = float.current
    if (!el || !fl) return
    const reduce = prefersReducedMotion()
    const ctx = gsap.context(() => {
      if (!reduce) {
        gsap.utils.toArray<HTMLElement>('[data-svc-row]').forEach((row) => {
          gsap.from(row.querySelectorAll('[data-svc-rise]'), {
            yPercent: 100,
            duration: 1.2,
            ease: 'expo.out',
            stagger: 0.06,
            scrollTrigger: { trigger: row, start: 'top 88%' },
          })
          gsap.from(row.querySelector('[data-svc-rule]'), {
            scaleX: 0,
            transformOrigin: 'left',
            duration: 1.4,
            ease: 'expo.out',
            scrollTrigger: { trigger: row, start: 'top 92%' },
          })
        })
      }
      if (!window.matchMedia('(pointer: fine)').matches) return
      const x = gsap.quickTo(fl, 'x', { duration: 0.7, ease: 'expo.out' })
      const y = gsap.quickTo(fl, 'y', { duration: 0.7, ease: 'expo.out' })
      const rot = gsap.quickTo(fl, 'rotation', { duration: 0.9, ease: 'expo.out' })
      let lastX = 0
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        x(e.clientX - r.left)
        y(e.clientY - r.top)
        rot(gsap.utils.clamp(-12, 12, (e.clientX - lastX) * 0.6))
        lastX = e.clientX
      }
      el.addEventListener('pointermove', onMove)
      return () => el.removeEventListener('pointermove', onMove)
    }, el)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={root} id="services" aria-labelledby="services-title" className="relative bg-lavender px-gutter py-[clamp(5rem,12vw,10rem)] text-ink">
      <div className="mb-12 grid gap-6 md:grid-cols-12">
        <p className="meta text-ink/70 md:col-span-3">What I do</p>
        <h2 id="services-title" className="display-wide text-balance text-[clamp(2rem,4.5vw,4.5rem)] md:col-span-9">
          The power of digital art, delivered with <span className="text-primary">precision.</span>
        </h2>
      </div>

      <ul onPointerLeave={() => setActive(null)}>
        {services.map((s, i) => (
          <li
            key={s.title}
            data-svc-row
            onPointerEnter={() => setActive(i)}
            className="group relative"
          >
            <div data-svc-rule className="h-px w-full bg-ink/25" />
            <div className="grid gap-4 py-8 md:grid-cols-12 md:items-center md:py-10">
              <span className="line-mask md:col-span-7">
                <h3 data-svc-rise className="display block text-[clamp(3rem,9vw,8.5rem)]">
                  <span className="block transition-[color,translate] duration-700 ease-out-expo md:group-hover:translate-x-6 md:group-hover:text-primary">
                    {s.title}
                  </span>
                </h3>
              </span>
              <span className="line-mask md:col-span-3">
                <p data-svc-rise className="max-w-[36ch] text-pretty leading-relaxed text-ink/75">
                  {s.body}
                </p>
              </span>
              <span className="line-mask md:col-span-2 md:justify-self-end">
                <span data-svc-rise className="meta flex flex-wrap gap-x-3 gap-y-1 text-ink md:flex-col md:items-end">
                  {s.tags.map((t) => (
                    <span key={t}>{t}</span>
                  ))}
                </span>
              </span>
            </div>
          </li>
        ))}
        <li aria-hidden="true" className="h-px w-full bg-ink/25" />
      </ul>

      <div
        ref={float}
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-20 hidden [@media(pointer:fine)]:block"
      >
        <div
          className="relative -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-3xl transition-[width,height,opacity] duration-500 ease-out-expo"
          style={{ width: active === null ? 0 : 320, height: active === null ? 0 : 220, opacity: active === null ? 0 : 1 }}
        >
          {services.map((s, i) => (
            <img
              key={s.image}
              src={s.image}
              alt=""
              loading="lazy"
              className="absolute inset-0 size-[320px] max-w-none object-cover transition-[clip-path,transform] duration-700 ease-out-expo"
              style={{
                clipPath: active === i ? 'inset(0% 0% 0% 0%)' : 'inset(100% 0% 0% 0%)',
                transform: active === i ? 'scale(1)' : 'scale(1.25)',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
