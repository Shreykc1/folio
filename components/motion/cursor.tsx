'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { prefersReducedMotion } from '@/lib/motion'

export function Cursor() {
  const arrowRef = useRef<HTMLDivElement>(null)
  const pillRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLSpanElement>(null)
  const splashRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const arrow = arrowRef.current
    const pill = pillRef.current
    const splashLayer = splashRef.current
    if (!arrow || !pill || !splashLayer || !window.matchMedia('(pointer: fine)').matches) return

    document.documentElement.classList.add('has-custom-cursor')

    // Instant 1:1 tracking for the arrow tip so clicking stays razor-accurate,
    // with a subtle silky spring follow on the floating "You" pill
    const pillX = gsap.quickTo(pill, 'x', { duration: 0.16, ease: 'power3.out' })
    const pillY = gsap.quickTo(pill, 'y', { duration: 0.16, ease: 'power3.out' })

    let shown = false
    let activeTarget: Element | null = null

    const show = () => {
      if (shown) return
      shown = true
      gsap.to([arrow, pill], { autoAlpha: 1, duration: 0.18, ease: 'power2.out' })
    }

    const hide = () => {
      if (!shown) return
      shown = false
      gsap.to([arrow, pill], { autoAlpha: 0, duration: 0.18, ease: 'power2.out' })
    }

    const spawnSplash = (x: number, y: number) => {
      if (prefersReducedMotion()) return

      const ns = 'http://www.w3.org/2000/svg'
      const svg = document.createElementNS(ns, 'svg')
      svg.setAttribute('width', '64')
      svg.setAttribute('height', '64')
      svg.setAttribute('viewBox', '-32 -32 64 64')
      svg.style.position = 'fixed'
      svg.style.left = `${x - 32}px`
      svg.style.top = `${y - 32}px`
      svg.style.pointerEvents = 'none'
      svg.style.overflow = 'visible'

      const count = 8
      const baseOffset = Math.random() * Math.PI * 0.25
      const lines: SVGLineElement[] = []

      for (let i = 0; i < count; i++) {
        const angle = baseOffset + (i / count) * Math.PI * 2
        const cos = Math.cos(angle)
        const sin = Math.sin(angle)
        const len = i % 2 === 0 ? 11 : 7.5
        const startR = 6
        const endR = startR + len

        const line = document.createElementNS(ns, 'line')
        line.setAttribute('x1', String(cos * startR))
        line.setAttribute('y1', String(sin * startR))
        line.setAttribute('x2', String(cos * endR))
        line.setAttribute('y2', String(sin * endR))
        line.setAttribute('stroke', '#000000')
        line.setAttribute('stroke-width', i % 2 === 0 ? '2.2' : '1.7')
        line.setAttribute('stroke-linecap', 'round')
        svg.appendChild(line)
        lines.push(line)
      }

      splashLayer.appendChild(svg)

      const tl = gsap.timeline({
        onComplete: () => svg.remove(),
      })

      lines.forEach((line, i) => {
        const angle = baseOffset + (i / count) * Math.PI * 2
        const travel = i % 2 === 0 ? 15 : 11
        tl.fromTo(
          line,
          { x: 0, y: 0, opacity: 1, scale: 0.45, transformOrigin: 'center' },
          {
            x: Math.cos(angle) * travel,
            y: Math.sin(angle) * travel,
            opacity: 0,
            scale: 1,
            duration: 0.38,
            ease: 'power3.out',
          },
          0,
        )
      })
    }

    const onMove = (e: PointerEvent) => {
      const { clientX: cx, clientY: cy } = e
      arrow.style.transform = `translate3d(${cx}px, ${cy}px, 0)`
      pillX(cx + 14)
      pillY(cy + 20)
      show()

      const target = (e.target as Element | null)?.closest('[data-cursor]') ?? null
      if (target !== activeTarget) {
        activeTarget = target
        if (labelRef.current) {
          labelRef.current.textContent = target?.getAttribute('data-cursor') || 'You'
        }
        gsap.fromTo(
          pill.firstElementChild,
          { scale: 0.92 },
          { scale: 1, duration: 0.3, ease: 'back.out(2.2)', overwrite: true },
        )
      }
    }

    const onDown = (e: PointerEvent) => {
      gsap.to(arrow.firstElementChild, { scale: 0.88, duration: 0.12, ease: 'power2.out' })
      spawnSplash(e.clientX, e.clientY)
    }

    const onUp = () => {
      gsap.to(arrow.firstElementChild, { scale: 1, duration: 0.28, ease: 'back.out(2.4)' })
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerdown', onDown, { passive: true })
    window.addEventListener('pointerup', onUp, { passive: true })
    document.addEventListener('mouseleave', hide)
    window.addEventListener('blur', hide)

    return () => {
      document.documentElement.classList.remove('has-custom-cursor')
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointerup', onUp)
      document.removeEventListener('mouseleave', hide)
      window.removeEventListener('blur', hide)
    }
  }, [])

  return (
    <>
      {/* Click splash burst layer */}
      <div
        ref={splashRef}
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[119] hidden overflow-hidden [@media(pointer:fine)]:block"
      />

      {/* Figma-style yellow arrow cursor with crisp black border (tip pinned at 0,0) */}
      <div
        ref={arrowRef}
        aria-hidden="true"
        className="invisible pointer-events-none fixed left-0 top-0 z-[120] hidden opacity-0 will-change-transform [@media(pointer:fine)]:block"
      >
        <svg
          width="22"
          height="24"
          viewBox="0 0 22 24"
          fill="none"
          className="origin-top-left drop-shadow-[0_2px_4px_rgba(13,13,15,0.28)]"
        >
          <path
            d="M2.2 1.8L20.2 10.6L11.7 13.1L8.4 21.6L2.2 1.8Z"
            fill="#FFD426"
            stroke="#0D0D0F"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
        </svg>
      </div>

      {/* Floating Figma-style "You" pill trailing smoothly below the cursor */}
      <div
        ref={pillRef}
        aria-hidden="true"
        className="invisible pointer-events-none fixed left-0 top-0 z-[120] hidden opacity-0 will-change-transform [@media(pointer:fine)]:block"
      >
        <span className="inline-flex items-center justify-center rounded-full border-[1.5px] border-ink bg-[#FFD426] px-2.5 py-0.5 text-[11px] font-semibold leading-tight tracking-[-0.01em] text-ink shadow-[0_3px_10px_rgba(13,13,15,0.22)]">
          <span ref={labelRef}>You</span>
        </span>
      </div>
    </>
  )
}
