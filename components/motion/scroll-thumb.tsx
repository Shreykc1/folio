'use client'

import { useEffect, useRef, useState } from 'react'
import { motionState } from '@/lib/motion'

export function ScrollThumb() {
  const thumbRef = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)
  const dragRef = useRef<{ startY: number; startScroll: number } | null>(null)

  useEffect(() => {
    const update = () => {
      const doc = document.documentElement
      const vh = window.innerHeight
      const maxScroll = doc.scrollHeight - vh
      if (maxScroll <= 4) {
        setVisible(false)
        return
      }
      setVisible(true)
      const thumb = thumbRef.current
      if (!thumb) return

      const trackPad = 12
      const trackH = vh - trackPad * 2
      const thumbH = Math.max(36, Math.round((vh / doc.scrollHeight) * trackH))
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
      const y = trackPad + progress * (trackH - thumbH)

      thumb.style.height = `${thumbH}px`
      thumb.style.transform = `translate3d(0, ${y}px, 0)`
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const ro = new ResizeObserver(update)
    ro.observe(document.body)

    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      ro.disconnect()
    }
  }, [])

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current
      if (!drag) return
      const doc = document.documentElement
      const vh = window.innerHeight
      const maxScroll = doc.scrollHeight - vh
      const trackH = vh - 24
      const thumbH = thumbRef.current?.offsetHeight ?? 48
      const scrollableTrack = Math.max(1, trackH - thumbH)
      const deltaY = e.clientY - drag.startY
      const target = Math.min(maxScroll, Math.max(0, drag.startScroll + (deltaY / scrollableTrack) * maxScroll))

      if (motionState.lenis) {
        motionState.lenis.scrollTo(target, { immediate: true })
      } else {
        window.scrollTo(0, target)
      }
    }

    const onUp = () => {
      dragRef.current = null
    }

    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
    }
  }, [])

  if (!visible) return null

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-y-0 right-1.5 z-[70] w-1.5">
      <div
        ref={thumbRef}
        onPointerDown={(e) => {
          e.preventDefault()
          dragRef.current = { startY: e.clientY, startScroll: window.scrollY }
        }}
        className="pointer-events-auto w-1 rounded-full bg-bone/55 mix-blend-difference transition-[width,background-color] duration-200 hover:w-1.5 hover:bg-bone/90 active:w-1.5"
      />
    </div>
  )
}
