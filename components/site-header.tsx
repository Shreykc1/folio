'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { LocalTime } from './local-time'
import { contact } from '@/lib/content'
import { motionState } from '@/lib/motion'

const nav = [
  { label: 'Work', href: '/#work' },
  { label: 'Services', href: '/#services' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#contact' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const pathname = usePathname()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (pathname !== '/') {
      setVisible(true)
      return
    }
    const check = () => {
      const hero = document.getElementById('hero')
      const pastHero = hero ? hero.getBoundingClientRect().bottom <= 80 : true
      const work = document.getElementById('work')
      const inWork = work
        ? (() => {
            const rect = work.getBoundingClientRect()
            return rect.top <= 80 && rect.bottom > 80
          })()
        : false
      setVisible(pastHero && !inWork)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [pathname])

  useEffect(() => {
    if (open) motionState.lenis?.stop()
    else motionState.lenis?.start()
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const show = visible || open

  return (
    <>
      <a
        href="#main"
        className="meta fixed left-4 top-4 z-[90] -translate-y-20 rounded-3xl bg-primary px-3 py-2 text-primary-foreground focus:translate-y-0"
      >
        Skip to content
      </a>
      <header
        aria-hidden={!show}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 px-gutter pt-5 text-bone mix-blend-difference transition-all duration-500 ease-out-expo ${show ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-4 opacity-0'
          }`}
      >
        <div className="grid grid-cols-2 items-start gap-4 md:grid-cols-12">
          <Link href="/" className="pointer-events-auto md:col-span-3" aria-label="Shrey Chandpa — home">
            <span className="meta block font-medium">Shrey Chandpa</span>
            <span className="meta block opacity-60">Designer & Developer</span>
          </Link>
          <div className="hidden md:col-span-3 md:block">
            <span className="meta block opacity-60">Based in</span>
            <span className="meta block">
              Mumbai, India — <LocalTime />
            </span>
          </div>
          <nav aria-label="Primary" className="hidden md:col-span-4 md:block">
            <ul className="flex gap-6">
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className="meta pointer-events-auto group relative inline-block">
                    {item.label}
                    <span className="absolute -bottom-0.5 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-out-expo group-hover:origin-left group-hover:scale-x-100" />
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="flex justify-end md:col-span-2">
            <a
              href={`mailto:${contact.email}`}
              className="meta group pointer-events-auto hidden flex-col items-end md:flex"
            >
              <span className="opacity-60">Booking Q1 2027</span>
              <span className="relative inline-flex items-center gap-1.5">
                Start a project
                <span aria-hidden="true" className="inline-block transition-transform duration-500 ease-out-expo group-hover:translate-x-1">
                  →
                </span>
              </span>
            </a>
            <button
              type="button"
              className="meta pointer-events-auto md:hidden"
              aria-expanded={open}
              aria-controls="mobile-menu"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
      </header>

      <div
        id="mobile-menu"
        hidden={!open}
        className="fixed inset-0 z-40 flex flex-col justify-between bg-ink px-gutter pb-8 pt-24 text-bone md:hidden"
      >
        <nav aria-label="Mobile">
          <ul className="flex flex-col gap-1">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={() => setOpen(false)} className="display block text-[18vw]">
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-1">
          <a href={`mailto:${contact.email}`} className="meta">
            {contact.email}
          </a>
          <LocalTime className="meta text-ink-muted" />
        </div>
      </div>
    </>
  )
}
