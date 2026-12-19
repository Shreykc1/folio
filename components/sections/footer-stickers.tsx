'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { albums, type AlbumTrack } from '@/lib/albums'
import { prefersReducedMotion } from '@/lib/motion'

type TornShape = {
  paperPath: string
  artPath: string
}

const TORN_SHAPES: TornShape[] = [
  {
    paperPath:
      'M6,3 L19,1.5 L31,3.5 L47,1 L62,3 L78,1.2 L93,3.5 L97.5,8 L96,21 L98.8,37 L96.5,53 L98.5,71 L96,86 L97.2,95 L88,97.5 L72,96 L56,98.8 L39,96.4 L23,98.5 L8,96.2 L2.5,91 L4,75 L1.5,58 L3.8,42 L1.2,24 L3.5,9 Z',
    artPath:
      'M10.5,8.5 L24,7.5 L42,9 L60,7.5 L78,8.8 L90.5,9.5 L91.8,24 L90.2,44 L91.8,66 L90.2,87 L89,91 L72,90 L52,91.5 L32,90.2 L12,91.2 L9,88 L10.2,68 L8.5,46 L10.2,26 Z',
  },
  {
    paperPath:
      'M4,5 L17,2 L34,4 L51,1.5 L68,3.8 L84,1.5 L95.5,4.5 L98.2,14 L96.2,30 L98.5,48 L96.4,66 L98.8,83 L95.2,95.5 L81,98 L65,96 L48,98.5 L31,96.2 L15,98.2 L4,94.5 L1.8,80 L3.6,62 L1.2,44 L3.8,27 L1.5,12 Z',
    artPath:
      'M9.5,10 L26,8.5 L48,9.8 L70,8.2 L89.5,10 L91.5,27 L90,48 L91.5,70 L89.5,89.5 L70,91 L48,89.8 L26,91.2 L10,89.5 L8.5,70 L10,48 L8.5,27 Z',
  },
  {
    paperPath:
      'M5,2.5 L22,4.2 L38,1.5 L55,3.5 L73,1.2 L89,3.8 L96.8,6.5 L98.5,20 L96,36 L98.2,54 L96.2,72 L98.4,88 L94,97 L78,95.8 L60,98.5 L42,96 L25,98.4 L9,95.5 L2.5,88 L4.2,71 L1.5,52 L3.8,34 L1.4,17 Z',
    artPath:
      'M10,8.8 L30,9.8 L52,8.2 L74,9.6 L90.2,9.2 L91.2,28 L89.8,50 L91.4,72 L89.5,90.2 L71,89.6 L50,91.2 L28,89.8 L10.2,90.4 L8.8,71 L10.2,49 L8.6,28 Z',
  },
  {
    paperPath:
      'M3.5,4 L18,1.2 L35,3.6 L52,1.5 L69,3.4 L85,1.8 L96.5,5 L98.6,18 L96.4,35 L98.5,52 L96,69 L98.2,85 L95,96.5 L79,98.2 L62,96.2 L45,98.6 L28,96.4 L12,98 L3.2,93 L1.5,77 L3.6,59 L1.4,41 L3.5,23 Z',
    artPath:
      'M9.2,9.5 L28,8.2 L50,9.5 L72,8.4 L90.5,9.8 L91.4,28 L90,50 L91.2,72 L90,90.2 L72,91.2 L50,89.8 L28,91.2 L9.8,90 L8.8,72 L10,50 L8.8,28 Z',
  },
  {
    paperPath:
      'M5.5,3 L20,1.6 L36,4 L54,1.2 L70,3.6 L86,1.4 L96,5.2 L98.4,17 L96,34 L98.6,51 L96.2,68 L98.4,86 L94.5,96.8 L77,95.6 L59,98.4 L41,96.2 L24,98.2 L8,95.8 L2.4,87 L4,70 L1.4,53 L3.8,35 L1.6,18 Z',
    artPath:
      'M10.2,9 L29,8.4 L51,9.8 L73,8.2 L90,9.5 L91.4,27 L89.8,49 L91.4,71 L89.8,90 L70,89.5 L49,91.2 L27,89.8 L10,90.5 L8.6,71 L10.2,49 L8.8,27 Z',
  },
  {
    paperPath:
      'M4.5,3.5 L19,1.8 L37,3.8 L53,1.2 L71,3.5 L87,1.6 L96.8,6 L98.2,21 L96,38 L98.5,56 L96.2,74 L98.4,90 L93.5,97.2 L76,96 L58,98.6 L40,96.2 L22,98.5 L7.5,95.2 L2,86 L3.8,69 L1.5,51 L3.6,33 L1.8,16 Z',
    artPath:
      'M9.8,9.2 L29,8.5 L51,9.6 L73,8.5 L90.4,10 L91.2,29 L89.8,51 L91.2,73 L89.6,90.4 L70,89.8 L49,91.2 L27,89.8 L9.8,90.2 L8.8,71 L10,49 L8.8,28 Z',
  },
  {
    paperPath:
      'M6,2 L23,3.8 L40,1.4 L57,3.6 L74,1.5 L90,3.8 L97,7.5 L98.6,23 L96.2,40 L98.4,58 L96,75 L98,91 L93,97.4 L75,96 L57,98.5 L39,96.2 L21,98.2 L7,95.4 L2.2,85 L3.8,67 L1.4,49 L3.8,31 L1.6,14 Z',
    artPath:
      'M10.4,8.6 L30,9.6 L52,8.2 L74,9.6 L90.4,9.8 L91.4,29 L89.8,51 L91.2,73 L89.4,90.4 L69,89.8 L48,91.2 L27,89.8 L10,90.4 L8.6,71 L10.2,49 L8.8,28 Z',
  },
]

type Body = {
  x: number
  y: number
  vx: number
  vy: number
  rot: number
  av: number
  size: number
  z: number
  dropped: boolean
}

type YTPlayerInstance = {
  loadVideoById: (id: string) => void
  playVideo: () => void
  pauseVideo: () => void
  destroy: () => void
}

declare global {
  interface Window {
    YT?: {
      Player: new (
        el: HTMLElement | string,
        opts: {
          height: string
          width: string
          videoId?: string
          playerVars?: Record<string, number | string>
          events?: {
            onReady?: () => void
            onStateChange?: (e: { data: number }) => void
            onError?: () => void
          }
        },
      ) => YTPlayerInstance
      PlayerState?: {
        PLAYING: number
        PAUSED: number
        ENDED: number
        BUFFERING: number
      }
    }
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<void> | null = null
function loadYouTubeApi(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve()
  if (window.YT?.Player) return Promise.resolve()
  if (ytApiPromise) return ytApiPromise

  ytApiPromise = new Promise<void>((resolve) => {
    const prev = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      prev?.()
      resolve()
    }
    const existing = document.querySelector<HTMLScriptElement>('script[src="https://www.youtube.com/iframe_api"]')
    if (!existing) {
      const s = document.createElement('script')
      s.src = 'https://www.youtube.com/iframe_api'
      s.async = true
      document.head.appendChild(s)
    }
  })
  return ytApiPromise
}

export function FooterStickers() {
  const arenaRef = useRef<HTMLDivElement>(null)
  const ytHostRef = useRef<HTMLDivElement>(null)
  const cardRefs = useRef<(HTMLDivElement | null)[]>([])
  const bodiesRef = useRef<Body[]>([])
  const dragRef = useRef<{
    index: number
    pointerId: number
    offsetX: number
    offsetY: number
    downX: number
    downY: number
    downTime: number
    lastX: number
    lastY: number
    lastTime: number
    vx: number
    vy: number
  } | null>(null)
  const topZRef = useRef(albums.length + 10)
  const hasEnteredRef = useRef(false)

  const playerRef = useRef<YTPlayerInstance | null>(null)
  const playerReadyRef = useRef(false)
  const pendingTrackRef = useRef<string | null>(null)

  const [activeId, setActiveId] = useState<string | null>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isBuffering, setIsBuffering] = useState(false)
  const [embedError, setEmbedError] = useState(false)
  const [dragIndex, setDragIndex] = useState<number | null>(null)

  const activeAlbum = albums.find((a) => a.id === activeId) ?? null

  const ensurePlayer = useCallback(async () => {
    if (playerRef.current) return
    await loadYouTubeApi()
    if (!ytHostRef.current || !window.YT?.Player || playerRef.current) return

    playerRef.current = new window.YT.Player(ytHostRef.current, {
      height: '200',
      width: '200',
      playerVars: {
        autoplay: 0,
        controls: 0,
        disablekb: 1,
        fs: 0,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
        origin: window.location.origin,
      },
      events: {
        onReady: () => {
          playerReadyRef.current = true
          if (pendingTrackRef.current) {
            const vid = pendingTrackRef.current
            pendingTrackRef.current = null
            playerRef.current?.loadVideoById(vid)
            playerRef.current?.playVideo()
          }
        },
        onStateChange: (e) => {
          const S = window.YT?.PlayerState
          if (!S) return
          if (e.data === S.PLAYING) {
            setIsPlaying(true)
            setIsBuffering(false)
            setEmbedError(false)
          } else if (e.data === S.BUFFERING) {
            setIsBuffering(true)
          } else if (e.data === S.PAUSED || e.data === S.ENDED) {
            setIsPlaying(false)
            setIsBuffering(false)
          }
        },
        onError: () => {
          setIsPlaying(false)
          setIsBuffering(false)
          setEmbedError(true)
        },
      },
    })
  }, [])

  const toggleAlbum = useCallback(
    async (album: AlbumTrack) => {
      setEmbedError(false)
      if (activeId === album.id) {
        if (isPlaying) {
          playerRef.current?.pauseVideo()
          setIsPlaying(false)
        } else {
          setIsBuffering(true)
          if (playerReadyRef.current && playerRef.current) {
            playerRef.current.playVideo()
          } else {
            pendingTrackRef.current = album.videoId
            await ensurePlayer()
          }
        }
        return
      }

      setActiveId(album.id)
      setIsBuffering(true)
      if (playerReadyRef.current && playerRef.current) {
        playerRef.current.loadVideoById(album.videoId)
        playerRef.current.playVideo()
      } else {
        pendingTrackRef.current = album.videoId
        await ensurePlayer()
      }
    },
    [activeId, isPlaying, ensurePlayer],
  )

  useEffect(() => {
    return () => {
      playerRef.current?.destroy()
      playerRef.current = null
      playerReadyRef.current = false
    }
  }, [])

  // Auto-scaling 2D sticker physics tuned for both small (7) and large (25+) collections
  useEffect(() => {
    const arena = arenaRef.current
    if (!arena || !albums.length) return

    const reduced = prefersReducedMotion()
    const count = albums.length

    const computeSize = (w: number, h: number) => {
      // Base sizing on a ~420px landing band so stickers stay crisp across the full footer height
      const bandH = Math.min(h, 420)
      const areaBudget = (w * bandH * 0.42) / Math.max(count, 1)
      const byDensity = Math.sqrt(areaBudget)
      const minSize = w < 640 ? 68 : 82
      const maxSize = w < 640 ? 108 : 156
      return Math.round(Math.max(minSize, Math.min(maxSize, byDensity)))
    }

    const initBodies = (dropped: boolean) => {
      const rect = arena.getBoundingClientRect()
      const w = Math.max(rect.width, 300)
      const h = Math.max(rect.height, 260)
      const size = computeSize(w, h)
      const half = size / 2
      const pad = 16
      const bottomPad = w >= 768 ? 88 : 16
      const usableW = Math.max(size, w - pad * 2 - size)
      const cols = Math.max(2, Math.min(count, Math.floor((w - pad * 2) / (size * 0.92))))

      bodiesRef.current = albums.map((_, i) => {
        const col = i % cols
        const row = Math.floor(i / cols)
        const xBase = pad + half + (cols > 1 ? (col / (cols - 1)) * usableW : usableW / 2)
        const jitterX = (((i * 43) % 30) - 15)
        const x = Math.max(half + pad, Math.min(w - half - pad, xBase + jitterX))

        const restY = Math.max(half + pad, h - half - bottomPad - row * (size * 0.72))
        // Enter gracefully from the open mid-band below the CTA so stickers never rain over "Let's work together"
        const dropBandY = Math.max(h * 0.44, h - bottomPad - size * 2.15)
        const startY = dropped && !reduced ? Math.min(restY, dropBandY - row * (size * 0.35)) : restY
        const rot = (i % 2 === 0 ? 1 : -1) * (4 + ((i * 7) % 13))

        return {
          x,
          y: startY,
          vx: dropped && !reduced ? (((i * 29) % 12) - 6) * 26 : 0,
          vy: dropped && !reduced ? -180 - (i % 4) * 55 : 0,
          rot,
          av: dropped && !reduced ? (i % 2 === 0 ? 1 : -1) * (25 + (i % 5) * 12) : 0,
          size,
          z: 10 + i,
          dropped: !dropped || reduced,
        }
      })
    }

    initBodies(!reduced)

    const applyDOM = () => {
      const bodies = bodiesRef.current
      for (let i = 0; i < bodies.length; i++) {
        const el = cardRefs.current[i]
        const b = bodies[i]
        if (!el || !b) continue
        const isDragging = dragRef.current?.index === i
        const scale = !b.dropped ? 0.65 : isDragging ? 1.09 : 1
        el.style.width = `${b.size}px`
        el.style.height = `${b.size}px`
        el.style.zIndex = String(b.z)
        el.style.opacity = b.dropped ? '1' : '0'
        el.style.transform = `translate3d(${b.x - b.size / 2}px, ${b.y - b.size / 2}px, 0) rotate(${b.rot}deg) scale(${scale})`
      }
    }
    applyDOM()

    let visible = false
    let rafId = 0
    let lastTs = performance.now()
    let dropStartTs = 0
    const staggerMs = Math.max(35, Math.min(75, 550 / Math.max(count, 1)))

    const step = (ts: number) => {
      rafId = 0
      if (!visible) return

      const dt = Math.min(0.032, Math.max(0.001, (ts - lastTs) / 1000))
      lastTs = ts

      const rect = arena.getBoundingClientRect()
      const w = Math.max(rect.width, 300)
      const h = Math.max(rect.height, 260)
      const bodies = bodiesRef.current
      const dragged = dragRef.current

      const GRAVITY = 1380
      const BOUNCE = 0.56
      const WALL_BOUNCE = 0.62
      const FLOOR_FRICTION = 0.88
      const AIR_DRAG = 0.994
      const ANG_DAMP = 0.94
      const pad = 10
      const bottomPad = w >= 768 ? 88 : 14

      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i]
        if (!b.dropped) {
          if (ts - dropStartTs >= i * staggerMs) {
            b.dropped = true
          } else {
            continue
          }
        }

        if (dragged && dragged.index === i) {
          const targetRot = Math.max(-24, Math.min(24, dragged.vx * 0.015))
          b.rot += (targetRot - b.rot) * 0.22
          b.av = 0
          continue
        }

        b.vy += GRAVITY * dt
        b.vx *= Math.pow(AIR_DRAG, dt * 60)
        b.vy *= Math.pow(AIR_DRAG, dt * 60)

        b.x += b.vx * dt
        b.y += b.vy * dt
        b.rot += b.av * dt
        b.av *= Math.pow(ANG_DAMP, dt * 60)

        const half = b.size / 2

        if (b.y + half > h - bottomPad) {
          b.y = h - bottomPad - half
          if (Math.abs(b.vy) > 95) {
            b.vy = -b.vy * BOUNCE
            b.av += b.vx * 0.06
          } else {
            b.vy = 0
          }
          b.vx *= Math.pow(FLOOR_FRICTION, dt * 60)
          if (Math.abs(b.vx) < 6) b.vx = 0
          if (Math.abs(b.av) < 3) b.av = 0
        }

        if (b.y - half < pad && b.vy < 0) {
          b.y = pad + half
          b.vy = -b.vy * WALL_BOUNCE
        }

        if (b.x - half < pad) {
          b.x = pad + half
          b.vx = Math.abs(b.vx) * WALL_BOUNCE
          b.av -= b.vy * 0.08
        } else if (b.x + half > w - pad) {
          b.x = w - pad - half
          b.vx = -Math.abs(b.vx) * WALL_BOUNCE
          b.av += b.vy * 0.08
        }
      }

      // 2-pass elastic collision solver for crisp piling even with 20+ stickers
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < bodies.length; i++) {
          const a = bodies[i]
          if (!a.dropped) continue
          for (let j = i + 1; j < bodies.length; j++) {
            const b = bodies[j]
            if (!b.dropped) continue

            const dx = b.x - a.x
            const dy = b.y - a.y
            const distSq = dx * dx + dy * dy
            const minDist = (a.size + b.size) * 0.43

            if (distSq > 0.0001 && distSq < minDist * minDist) {
              const dist = Math.sqrt(distSq)
              const nx = dx / dist
              const ny = dy / dist
              const overlap = minDist - dist

              const aDragged = dragged?.index === i
              const bDragged = dragged?.index === j

              if (aDragged) {
                b.x += nx * overlap
                b.y += ny * overlap
              } else if (bDragged) {
                a.x -= nx * overlap
                a.y -= ny * overlap
              } else {
                a.x -= nx * overlap * 0.5
                a.y -= ny * overlap * 0.5
                b.x += nx * overlap * 0.5
                b.y += ny * overlap * 0.5
              }

              const rvx = b.vx - a.vx
              const rvy = b.vy - a.vy
              const velAlongNormal = rvx * nx + rvy * ny

              if (velAlongNormal < 0) {
                const e = 0.58
                const impulse = (-(1 + e) * velAlongNormal) / (aDragged || bDragged ? 1 : 2)
                const ix = impulse * nx
                const iy = impulse * ny

                if (!aDragged) {
                  a.vx -= ix
                  a.vy -= iy
                  a.av -= (nx * rvy - ny * rvx) * 0.04
                }
                if (!bDragged) {
                  b.vx += ix
                  b.vy += iy
                  b.av += (nx * rvy - ny * rvx) * 0.04
                }
              }
            }
          }
        }
      }

      applyDOM()
      rafId = requestAnimationFrame(step)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          visible = entry.isIntersecting
          if (visible) {
            loadYouTubeApi().then(() => ensurePlayer())
            if (!hasEnteredRef.current) {
              hasEnteredRef.current = true
              dropStartTs = performance.now()
            }
            if (!reduced && !rafId) {
              lastTs = performance.now()
              rafId = requestAnimationFrame(step)
            }
          } else if (rafId) {
            cancelAnimationFrame(rafId)
            rafId = 0
          }
        }
      },
      { threshold: 0.08 },
    )
    io.observe(arena)

    const onResize = () => {
      const rect = arena.getBoundingClientRect()
      const w = Math.max(rect.width, 300)
      const h = Math.max(rect.height, 260)
      const nextSize = computeSize(w, h)
      const pad = 10
      bodiesRef.current.forEach((b) => {
        b.size = nextSize
        const half = nextSize / 2
        b.x = Math.max(half + pad, Math.min(w - half - pad, b.x))
        b.y = Math.max(half + pad, Math.min(h - half - pad, b.y))
      })
      applyDOM()
    }
    window.addEventListener('resize', onResize)

    return () => {
      io.disconnect()
      window.removeEventListener('resize', onResize)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [ensurePlayer])

  const onPointerDown = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    const arena = arenaRef.current
    const b = bodiesRef.current[index]
    if (!arena || !b) return

    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)

    const rect = arena.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const now = performance.now()

    topZRef.current += 1
    b.z = topZRef.current
    b.dropped = true
    b.vx = 0
    b.vy = 0

    dragRef.current = {
      index,
      pointerId: e.pointerId,
      offsetX: b.x - px,
      offsetY: b.y - py,
      downX: e.clientX,
      downY: e.clientY,
      downTime: now,
      lastX: px,
      lastY: py,
      lastTime: now,
      vx: 0,
      vy: 0,
    }
    setDragIndex(index)
  }

  const onPointerMove = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const arena = arenaRef.current
    const b = bodiesRef.current[index]
    if (!drag || drag.index !== index || !arena || !b) return

    const rect = arena.getBoundingClientRect()
    const px = e.clientX - rect.left
    const py = e.clientY - rect.top
    const now = performance.now()
    const dt = Math.max(0.004, (now - drag.lastTime) / 1000)

    const half = b.size / 2
    const nextX = Math.max(half + 6, Math.min(rect.width - half - 6, px + drag.offsetX))
    const nextY = Math.max(half + 6, Math.min(rect.height - half - 6, py + drag.offsetY))

    const instVx = (px - drag.lastX) / dt
    const instVy = (py - drag.lastY) / dt
    drag.vx = drag.vx * 0.45 + instVx * 0.55
    drag.vy = drag.vy * 0.45 + instVy * 0.55
    drag.lastX = px
    drag.lastY = py
    drag.lastTime = now

    b.x = nextX
    b.y = nextY
  }

  const onPointerUp = (index: number, e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current
    const b = bodiesRef.current[index]
    if (!drag || drag.index !== index || !b) return

    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId)
    }

    const dist = Math.hypot(e.clientX - drag.downX, e.clientY - drag.downY)
    const heldMs = performance.now() - drag.downTime

    dragRef.current = null
    setDragIndex(null)

    if (dist < 8 && heldMs < 320) {
      b.vy = -440
      b.vx = (Math.random() - 0.5) * 140
      b.av = (Math.random() - 0.5) * 180
      void toggleAlbum(albums[index])
    } else {
      const MAX_SPEED = 1850
      b.vx = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, drag.vx * 0.9))
      b.vy = Math.max(-MAX_SPEED, Math.min(MAX_SPEED, drag.vy * 0.9))
      b.av = Math.max(-420, Math.min(420, drag.vx * 0.22))
    }
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
      {/* Hidden YouTube Music audio iframe host */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed bottom-0 right-0 -z-10 h-[200px] w-[200px] overflow-hidden opacity-0"
      >
        <div ref={ytHostRef} />
      </div>

      {/* Minimal floating Now Playing pill (sits in the open band below the CTA, clearing the fixed SiteHeader) */}
      {activeAlbum && (
        <div className="pointer-events-auto absolute right-[var(--gutter)] top-20 z-30 flex max-w-[calc(100%-2*var(--gutter))] items-center gap-2.5 rounded-full bg-ink/[0.06] py-1 pl-1 pr-3 backdrop-blur-md md:top-[48%] md:-translate-y-1/2">
          <button
            type="button"
            onClick={() => void toggleAlbum(activeAlbum)}
            aria-label={isPlaying ? `Pause ${activeAlbum.title}` : `Play ${activeAlbum.title}`}
            className="relative size-8 shrink-0 overflow-hidden rounded-full ring-1 ring-ink/15"
          >
            <img
              src={activeAlbum.src}
              alt=""
              className={`size-full object-cover ${isPlaying ? 'animate-[spin_9s_linear_infinite]' : ''}`}
            />
            <span className="absolute inset-0 flex items-center justify-center bg-ink/40 text-[10px] text-bone">
              {isBuffering ? '···' : isPlaying ? '❚❚' : '▶'}
            </span>
          </button>

          <div className="min-w-0 max-w-[160px] sm:max-w-[220px]">
            <div className="flex items-center gap-1.5">
              {isPlaying && (
                <span aria-hidden="true" className="inline-flex h-2.5 shrink-0 items-end gap-[2px]">
                  <span className="w-[2px] animate-[eqBar_0.65s_ease-in-out_infinite] rounded-full bg-emerald" />
                  <span className="w-[2px] animate-[eqBar_0.5s_ease-in-out_0.15s_infinite] rounded-full bg-emerald" />
                  <span className="w-[2px] animate-[eqBar_0.75s_ease-in-out_0.3s_infinite] rounded-full bg-emerald" />
                </span>
              )}
              <p className="meta truncate text-xs font-medium text-ink">{activeAlbum.title}</p>
            </div>
            <p className="meta truncate text-[11px] text-muted-foreground">
              {embedError ? 'Open in YouTube Music' : `${activeAlbum.artist} · ${activeAlbum.album}`}
            </p>
          </div>

          <a
            href={`https://music.youtube.com/watch?v=${activeAlbum.videoId}`}
            target="_blank"
            rel="noreferrer"
            className="meta shrink-0 text-[11px] text-ink/75 transition-colors hover:text-primary"
          >
            YT Music ↗
          </a>
        </div>
      )}

      {/* Full-footer transparent sticker physics arena */}
      <div
        ref={arenaRef}
        aria-label="Playable album cover stickers"
        className="pointer-events-none relative size-full"
      >

        {albums.map((album, i) => {
          const shape = TORN_SHAPES[i % TORN_SHAPES.length]
          const isCurrent = activeId === album.id
          const playingThis = isCurrent && isPlaying
          const draggingThis = dragIndex === i
          const clipId = `torn-art-${album.id}`
          const sheenId = `sticker-sheen-${album.id}`

          return (
            <div
              key={album.id}
              ref={(el) => {
                cardRefs.current[i] = el
              }}
              role="button"
              tabIndex={0}
              aria-pressed={playingThis}
              aria-label={`${playingThis ? 'Pause' : 'Play'} ${album.title} by ${album.artist} — hold and drag to toss`}
              data-cursor={draggingThis ? 'Toss' : playingThis ? 'Pause' : 'Play'}
              onPointerDown={(e) => onPointerDown(i, e)}
              onPointerMove={(e) => onPointerMove(i, e)}
              onPointerUp={(e) => onPointerUp(i, e)}
              onPointerCancel={(e) => onPointerUp(i, e)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  void toggleAlbum(album)
                }
              }}
              className={`group pointer-events-auto absolute left-0 top-0 select-none touch-none will-change-transform focus-visible:outline-2 focus-visible:outline-emerald ${
                draggingThis ? 'cursor-grabbing' : 'cursor-grab'
              }`}
              style={{
                filter: draggingThis
                  ? 'drop-shadow(0 3px 4px rgba(13,13,15,0.22)) drop-shadow(0 26px 36px rgba(13,13,15,0.34))'
                  : playingThis
                    ? 'drop-shadow(0 2px 3px rgba(13,13,15,0.22)) drop-shadow(0 0 18px rgba(0,159,103,0.45)) drop-shadow(0 18px 26px rgba(13,13,15,0.26))'
                    : 'drop-shadow(0 2px 2px rgba(13,13,15,0.18)) drop-shadow(0 14px 22px rgba(13,13,15,0.22))',
              }}
            >
              <svg
                viewBox="0 0 100 100"
                className="pointer-events-none size-full overflow-visible"
                aria-hidden="true"
              >
                <defs>
                  <clipPath id={clipId}>
                    <path d={shape.artPath} />
                  </clipPath>
                  <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
                    <stop offset="45%" stopColor="#ffffff" stopOpacity="0" />
                    <stop offset="100%" stopColor="#000000" stopOpacity="0.16" />
                  </linearGradient>
                </defs>

                {/* Crisp paper-white torn sticker margin */}
                <path d={shape.paperPath} fill="#FAF9F5" />
                <path d={shape.paperPath} fill="none" stroke="rgba(13,13,15,0.1)" strokeWidth="0.7" />

                {/* Album cover clipped inside torn paper border */}
                <image
                  href={album.src}
                  x="7"
                  y="7"
                  width="86"
                  height="86"
                  preserveAspectRatio="xMidYMid slice"
                  clipPath={`url(#${clipId})`}
                />

                <path
                  d={shape.artPath}
                  fill={`url(#${sheenId})`}
                  className="opacity-30 transition-opacity duration-300 group-hover:opacity-55"
                />
              </svg>

              {isCurrent && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-1 -top-1 flex size-7 items-center justify-center rounded-full bg-emerald text-[10px] font-semibold text-ink shadow-md ring-2 ring-[#FAF9F5]"
                >
                  {isBuffering ? (
                    '·'
                  ) : playingThis ? (
                    <span className="inline-flex h-2.5 items-end gap-[2px]">
                      <span className="w-[2px] animate-[eqBar_0.65s_ease-in-out_infinite] rounded-full bg-ink" />
                      <span className="w-[2px] animate-[eqBar_0.5s_ease-in-out_0.15s_infinite] rounded-full bg-ink" />
                      <span className="w-[2px] animate-[eqBar_0.75s_ease-in-out_0.3s_infinite] rounded-full bg-ink" />
                    </span>
                  ) : (
                    '▶'
                  )}
                </span>
              )}

              <span className="pointer-events-none absolute inset-x-1 -bottom-2.5 flex justify-center opacity-0 transition-opacity duration-200 group-hover:opacity-100">
                <span className="max-w-full truncate rounded-full bg-ink/90 px-2 py-0.5 text-[10px] font-medium text-bone shadow-sm ring-1 ring-bone/15">
                  {album.title}
                </span>
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
