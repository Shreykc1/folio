'use client'

import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { onIntroDone, prefersReducedMotion } from '@/lib/motion'

type StickerId = 'smile' | 'hoodie' | 'rose'
type Beat = 'hero' | 'work' | 'services' | 'about' | 'contact'

const stickers: Record<StickerId, { src: string; width: number; height: number }> = {
  smile: { src: '/stickers/smile.webp', width: 502, height: 640 },
  hoodie: { src: '/stickers/hoodie.webp', width: 640, height: 471 },
  rose: { src: '/stickers/rose.webp', width: 418, height: 640 },
}

const stickerOrder: StickerId[] = ['smile', 'hoodie', 'rose']

const stickerDefaultBeat: Record<StickerId, Beat> = {
  smile: 'hero',
  hoodie: 'work',
  rose: 'contact',
}

const beats: Record<Beat, { sticker: StickerId; line: string; restRotate: number }> = {
  hero: { sticker: 'smile', line: 'Hey, I’m Shrey', restRotate: -4 },
  work: { sticker: 'hoodie', line: 'Wait till you see these.', restRotate: 3.5 },
  services: { sticker: 'hoodie', line: 'What are we building?', restRotate: -2.5 },
  about: { sticker: 'smile', line: 'Nice to meet you.', restRotate: 3 },
  contact: { sticker: 'rose', line: 'Let’s make something good.', restRotate: -3.5 },
}

const sectionBeat: [string, Beat][] = [
  ['contact', 'contact'],
  ['about', 'about'],
  ['services', 'services'],
  ['work', 'work'],
]

export function Mascot() {
  const root = useRef<HTMLDivElement>(null)
  const body = useRef<HTMLDivElement>(null)
  const bubble = useRef<HTMLParagraphElement>(null)
  const [beat, setBeat] = useState<Beat>('hero')
  const [visible, setVisible] = useState(false)
  const beatRef = useRef<Beat>('hero')

  useEffect(() => onIntroDone(() => setVisible(true)), [])

  useEffect(() => {
    const el = root.current
    if (!el || !visible) return
    const reduced = prefersReducedMotion()

    if (!reduced) {
      gsap.fromTo(
        el,
        { yPercent: 140, rotate: -18, scale: 0.85 },
        { yPercent: 0, rotate: 0, scale: 1, duration: 1.4, ease: 'elastic.out(1, 0.55)', delay: 0.4 },
      )
      gsap.set(body.current, { rotate: beats[beatRef.current].restRotate })
      gsap.to(body.current, { y: -6, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 })
    }

    const pick = () => {
      const probe = window.innerHeight * 0.55
      let next: Beat = 'hero'
      for (const [id, b] of sectionBeat) {
        const s = document.getElementById(id)
        if (s && s.getBoundingClientRect().top < probe) {
          next = b
          break
        }
      }
      if (next !== beatRef.current) swap(next)
    }

    const swap = (next: Beat) => {
      beatRef.current = next
      const targetRotate = beats[next].restRotate
      if (reduced) {
        setBeat(next)
        return
      }
      gsap
        .timeline()
        .to(body.current, {
          scaleX: 1.09,
          scaleY: 0.86,
          rotate: targetRotate * 1.9,
          duration: 0.14,
          ease: 'power2.in',
        })
        .add(() => setBeat(next))
        .to(body.current, {
          scaleX: 1,
          scaleY: 1,
          rotate: targetRotate,
          duration: 0.9,
          ease: 'elastic.out(1.08, 0.44)',
        })
      gsap.fromTo(
        bubble.current,
        { autoAlpha: 0, y: 8, scale: 0.92 },
        { autoAlpha: 1, y: 0, scale: 1, duration: 0.6, ease: 'back.out(2)', delay: 0.1 },
      )
    }

    const tilt = (e: PointerEvent) => {
      if (reduced || !body.current) return
      const r = body.current.getBoundingClientRect()
      const dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth
      const dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight
      gsap.to(body.current, { rotateY: dx * 22, rotateX: -dy * 15, duration: 0.8, ease: 'power3.out' })
    }

    window.addEventListener('scroll', pick, { passive: true })
    window.addEventListener('pointermove', tilt)
    pick()
    ;(el as HTMLDivElement & { __swap?: (b: Beat) => void }).__swap = swap
    return () => {
      window.removeEventListener('scroll', pick)
      window.removeEventListener('pointermove', tilt)
    }
  }, [visible])

  const cycle = () => {
    const el = root.current as (HTMLDivElement & { __swap?: (b: Beat) => void }) | null
    const currentSticker = beats[beatRef.current].sticker
    const nextSticker = stickerOrder[(stickerOrder.indexOf(currentSticker) + 1) % stickerOrder.length]
    el?.__swap?.(stickerDefaultBeat[nextSticker])
  }

  const active = beats[beat]

  return (
    <div
      ref={root}
      className="pointer-events-none fixed bottom-4 right-4 z-40 flex items-end gap-2.5 md:bottom-6 md:right-6"
      style={{ visibility: visible ? 'visible' : 'hidden' }}
    >
      <p
        ref={bubble}
        role="status"
        aria-live="polite"
        className="mb-16 hidden max-w-[16ch] rounded-[1.25rem] rounded-br-md bg-foreground px-4 py-2.5 text-sm font-medium leading-snug text-background shadow-[0_10px_30px_-10px_rgb(0_0_0/0.4)] sm:block"
      >
        {active.line}
      </p>
      <button
        type="button"
        onClick={cycle}
        aria-label="Shrey's photo sticker — tap to switch sticker"
        className="pointer-events-auto relative h-28 w-24 [perspective:700px] md:h-36 md:w-32"
        data-cursor="Hi!"
      >
        <div ref={body} className="relative size-full origin-bottom [transform-style:preserve-3d]">
          {stickerOrder.map((id) => {
            const s = stickers[id]
            return (
              <img
                key={id}
                src={s.src}
                alt=""
                width={s.width}
                height={s.height}
                draggable={false}
                className="absolute inset-0 size-full select-none object-contain object-bottom drop-shadow-[0_1px_1.5px_rgb(13_13_15/0.28)] drop-shadow-[0_14px_22px_rgb(13_13_15/0.34)] transition-opacity duration-150"
                style={{ opacity: id === active.sticker ? 1 : 0 }}
              />
            )
          })}
        </div>
      </button>
    </div>
  )
}
