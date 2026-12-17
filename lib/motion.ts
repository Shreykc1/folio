import type Lenis from 'lenis'

export const motionState: {
  lenis: Lenis | null
  velocity: number
  introDone: boolean
} = {
  lenis: null,
  velocity: 0,
  introDone: false,
}

export const INTRO_EVENT = 'intro:done'

export function onIntroDone(cb: () => void) {
  if (motionState.introDone) {
    cb()
    return () => {}
  }
  window.addEventListener(INTRO_EVENT, cb, { once: true })
  return () => window.removeEventListener(INTRO_EVENT, cb)
}

export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
}
