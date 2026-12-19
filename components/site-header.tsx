'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'
import { LocalTime } from './local-time'
import { contact } from '@/lib/content'
import { motionState } from '@/lib/motion'

const nav = [
  { id: 'work', label: 'Work', href: '/#work' },
  { id: 'services', label: 'Services', href: '/#services' },
  { id: 'about', label: 'About', href: '/#about' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
] as const

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [visible, setVisible] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)
  const [hoveredId, setHoveredId] = useState<string | null>(null)
  const [pillRect, setPillRect] = useState<{ left: number; width: number } | null>(null)
  const navListRef = useRef<HTMLUListElement>(null)
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({})
  const pathname = usePathname()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    if (pathname !== '/') {
      setVisible(true)
      setActiveId('work')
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

      const probe = window.innerHeight * 0.35
      let current: string | null = null
      for (let i = nav.length - 1; i >= 0; i--) {
        const sec = document.getElementById(nav[i].id)
        if (sec && sec.getBoundingClientRect().top <= probe) {
          current = nav[i].id
          break
        }
      }
      setActiveId(current)
    }
    check()
    window.addEventListener('scroll', check, { passive: true })
    window.addEventListener('resize', check)
    return () => {
      window.removeEventListener('scroll', check)
      window.removeEventListener('resize', check)
    }
  }, [pathname])

  // Keep the sliding highlight pill aligned with the hovered or active link
  useEffect(() => {
    const targetId = hoveredId ?? activeId
    if (!targetId) {
      setPillRect(null)
      return
    }
    const el = linkRefs.current[targetId]
    const list = navListRef.current
    if (!el || !list) return
    const lr = list.getBoundingClientRect()
    const er = el.getBoundingClientRect()
    setPillRect({ left: er.left - lr.left, width: er.width })
  }, [activeId, hoveredId, visible])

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

      {/* Floating liquid-glass pill nav — crisp legibility over bone, lavender, cobalt & white */}
      <header
        aria-hidden={!show}
        className={`pointer-events-none fixed inset-x-0 top-0 z-50 px-gutter pt-4 transition-all duration-500 ease-out-expo ${
          show ? 'visible translate-y-0 opacity-100' : 'invisible -translate-y-5 opacity-0'
        }`}
      >
        <div className="flex items-center justify-between gap-3">
          {/* Left: Identity pill */}
          <Link
            href="/"
            aria-label="Shrey Chandpa — home"
            className="liquid-glass pointer-events-auto inline-flex items-center gap-2 rounded-full px-4 py-2 text-bone transition-transform duration-300 hover:scale-[1.02]"
          >
            <span className="meta text-xs font-medium md:text-sm">Shrey Chandpa</span>
            <span className="meta hidden text-xs text-bone/55 lg:inline">
              · <LocalTime />
            </span>
          </Link>

          {/* Center: Orvante-style segmented pill with sliding active/hover capsule */}
          <nav
            aria-label="Primary"
            className="liquid-glass pointer-events-auto hidden rounded-full p-1 md:block"
            onPointerLeave={() => setHoveredId(null)}
          >
            <ul ref={navListRef} className="relative flex items-center">
              {pillRect && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 rounded-full bg-bone transition-all duration-300 ease-out-expo"
                  style={{ left: pillRect.left, width: pillRect.width }}
                />
              )}
              {nav.map((item) => {
                const isLit = (hoveredId ?? activeId) === item.id
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      ref={(el) => {
                        linkRefs.current[item.id] = el
                      }}
                      onPointerEnter={() => setHoveredId(item.id)}
                      onFocus={() => setHoveredId(item.id)}
                      onBlur={() => setHoveredId(null)}
                      className={`meta relative z-10 block rounded-full px-4 py-1.5 text-xs transition-colors duration-300 md:text-sm ${
                        isLit ? 'text-ink' : 'text-bone/80 hover:text-bone'
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* Right: Text-roll CTA pill (desktop) + Menu pill (mobile) */}
          <div className="flex items-center gap-2">
            <a
              href={`mailto:${contact.email}?subject=New%20project`}
              className="btn-roll pointer-events-auto hidden bg-ink py-1.5 pl-4 pr-1.5 text-xs font-medium text-bone shadow-[0_10px_28px_rgba(13,13,15,0.22)] ring-1 ring-bone/15 hover:bg-primary md:inline-flex md:text-sm"
            >
              <span className="btn-roll__label">
                <span className="btn-roll__inner">
                  <span>Start a project</span>
                  <span aria-hidden="true">Start a project</span>
                </span>
              </span>
              <span className="btn-roll__chip size-7 bg-bone text-ink" aria-hidden="true">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </span>
            </a>

            <button
              type="button"
              className="liquid-glass meta pointer-events-auto rounded-full px-4 py-2 text-xs text-bone md:hidden"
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
            {nav.map((item, i) => (
              <li key={item.href} className="border-b border-bone/12 py-2">
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="display flex items-baseline justify-between text-[16vw]"
                >
                  <span>{item.label}</span>
                  <span className="meta text-xs text-bone/45">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex flex-col gap-2">
          <a href={`mailto:${contact.email}`} className="meta text-bone">
            {contact.email}
          </a>
          <div className="flex items-center justify-between text-ink-muted">
            <span className="meta text-xs">Mumbai, India</span>
            <LocalTime className="meta text-xs" />
          </div>
        </div>
      </div>
    </>
  )
}
