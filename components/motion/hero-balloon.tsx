'use client'

import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { prefersReducedMotion } from '@/lib/motion'

type HeroBalloonProps = {
  /** Ref holding 0..1 progress from Hero's pinned ScrollTrigger */
  progressRef: React.MutableRefObject<number>
}

/**
 * Generates a lightweight procedural studio softbox environment texture
 * so the latex balloon gets a crisp, continuous white specular highlight
 * along its entire curved body (matching a real glossy sky-blue balloon).
 */
function createStudioEnv(renderer: THREE.WebGLRenderer): THREE.Texture {
  const pmrem = new THREE.PMREMGenerator(renderer)
  pmrem.compileEquirectangularShader()

  const envScene = new THREE.Scene()
  envScene.background = new THREE.Color('#0c4a8a')

  // Bright overhead + upper-front softbox strips for the signature white latex streak
  const stripMat = new THREE.MeshBasicMaterial({ color: '#ffffff' })
  const strip1 = new THREE.Mesh(new THREE.PlaneGeometry(24, 3.2), stripMat)
  strip1.position.set(0, 7, 6)
  strip1.lookAt(0, 0, 0)
  envScene.add(strip1)

  const strip2 = new THREE.Mesh(new THREE.PlaneGeometry(22, 2.0), stripMat)
  strip2.position.set(-4, 5, -7)
  strip2.lookAt(0, 0, 0)
  envScene.add(strip2)

  // Cyan-sky bounce panel on the side for glossy latex rim color
  const cyanMat = new THREE.MeshBasicMaterial({ color: '#5ce1ff' })
  const sidePanel = new THREE.Mesh(new THREE.PlaneGeometry(20, 10), cyanMat)
  sidePanel.position.set(10, 0, 4)
  sidePanel.lookAt(0, 0, 0)
  envScene.add(sidePanel)

  // Deep cobalt floor bounce so the underside has rich blue depth
  const floorMat = new THREE.MeshBasicMaterial({ color: '#003899' })
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(30, 30), floorMat)
  floor.position.set(0, -8, 0)
  floor.rotation.x = -Math.PI / 2
  envScene.add(floor)

  const rt = pmrem.fromScene(envScene, 0.03)
  stripMat.dispose()
  cyanMat.dispose()
  floorMat.dispose()
  strip1.geometry.dispose()
  strip2.geometry.dispose()
  sidePanel.geometry.dispose()
  floor.geometry.dispose()
  pmrem.dispose()

  return rt.texture
}

export function HeroBalloon({ progressRef }: HeroBalloonProps) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas || prefersReducedMotion()) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      })
    } catch {
      return
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.12

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100)
    camera.position.set(0, 0, 12)

    const envMap = createStudioEnv(renderer)
    scene.environment = envMap

    // Studio lighting for crisp white specular + vibrant sky-blue midtones + deep blue underside
    const keyLight = new THREE.DirectionalLight('#ffffff', 2.4)
    keyLight.position.set(3, 8, 9)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight('#7ae8ff', 1.6)
    rimLight.position.set(-7, 4, 5)
    scene.add(rimLight)

    const fillLight = new THREE.HemisphereLight('#bceeff', '#003ea8', 0.95)
    scene.add(fillLight)

    // Thin glossy sky-blue latex balloon material
    const balloonMat = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#0998ff'),
      emissive: new THREE.Color('#0046b8'),
      emissiveIntensity: 0.16,
      roughness: 0.12,
      metalness: 0.04,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0,
      envMapIntensity: 1.35,
    })

    // Long, gentle left-to-right S-wave near the lower edge of the cutout (just above the marquee)
    const basePoints = [
      new THREE.Vector3(-12.8, -2.25, -1.0),
      new THREE.Vector3(-6.2, -3.15, 0.7),
      new THREE.Vector3(0.0, -2.35, -0.4),
      new THREE.Vector3(6.4, -3.05, 0.65),
      new THREE.Vector3(12.8, -2.45, -0.9),
    ]

    const TUBULAR_SEGMENTS = 220
    const RADIAL_SEGMENTS = 28
    const RADIUS = 0.27

    const curve = new THREE.CatmullRomCurve3(basePoints, false, 'centripetal', 0.5)
    const tubeGeo = new THREE.TubeGeometry(curve, TUBULAR_SEGMENTS, RADIUS, RADIAL_SEGMENTS, false)
    tubeGeo.setDrawRange(0, 0)

    const balloonGroup = new THREE.Group()
    const tubeMesh = new THREE.Mesh(tubeGeo, balloonMat)
    balloonGroup.add(tubeMesh)

    // Smooth rounded balloon tip cap at the leading edge as it grows left -> right
    const capGeo = new THREE.SphereGeometry(RADIUS * 1.02, 20, 16)
    const headCap = new THREE.Mesh(capGeo, balloonMat)
    headCap.visible = false
    balloonGroup.add(headCap)

    scene.add(balloonGroup)

    // Precompute total index count so setDrawRange reveals cleanly segment-by-segment
    const indicesPerSegment = RADIAL_SEGMENTS * 6
    const tmpPoint = new THREE.Vector3()

    const resize = () => {
      const w = Math.max(1, wrap.clientWidth)
      const h = Math.max(1, wrap.clientHeight)
      camera.aspect = w / h
      // Keep the left-to-right wave spanning cleanly across ultrawide, laptop, and mobile viewports
      camera.position.z = camera.aspect < 1 ? 18 : Math.max(11, 14.5 / Math.sqrt(camera.aspect))
      camera.updateProjectionMatrix()
      renderer.setSize(w, h, false)
    }
    resize()

    let smoothP = 0
    let mx = 0
    let my = 0
    let tmx = 0
    let tmy = 0
    let active = true
    let rafId = 0
    const start = performance.now()

    const onPointer = (e: PointerEvent) => {
      tmx = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2
      tmy = (e.clientY / Math.max(window.innerHeight, 1) - 0.5) * 2
    }

    const render = () => {
      rafId = 0
      if (!active || document.hidden) return

      // Map Hero's scroll progress (starts as the top black band collapses at ~0.08 -> finishes at ~0.92)
      const raw = progressRef.current
      const mapped = Math.min(1, Math.max(0, (raw - 0.06) / 0.86))
      smoothP += (mapped - smoothP) * 0.14

      mx += (tmx - mx) * 0.06
      my += (tmy - my) * 0.06

      const t = (performance.now() - start) / 1000

      if (smoothP <= 0.004) {
        tubeGeo.setDrawRange(0, 0)
        headCap.visible = false
      } else {
        // Ease the left-to-right growth smoothly
        const eased = 1 - Math.pow(1 - smoothP, 2.2)
        const segs = Math.max(1, Math.floor(eased * TUBULAR_SEGMENTS))
        tubeGeo.setDrawRange(0, segs * indicesPerSegment)

        const u = segs / TUBULAR_SEGMENTS
        curve.getPointAt(u, tmpPoint)
        headCap.position.copy(tmpPoint)
        headCap.visible = u < 0.995
      }

      // Subtle living 3D float + gentle cursor depth tilt
      balloonGroup.position.y = Math.sin(t * 1.05) * 0.1 + my * -0.18
      balloonGroup.rotation.x = Math.sin(t * 0.8) * 0.035 + my * 0.06
      balloonGroup.rotation.y = Math.cos(t * 0.65) * 0.035 + mx * 0.08
      balloonGroup.rotation.z = Math.sin(t * 0.5) * 0.015

      renderer.render(scene, camera)
      rafId = requestAnimationFrame(render)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          active = entry.isIntersecting
          if (active && !rafId) {
            rafId = requestAnimationFrame(render)
          }
        }
      },
      { threshold: 0 },
    )
    io.observe(wrap)

    window.addEventListener('resize', resize)
    window.addEventListener('pointermove', onPointer, { passive: true })
    rafId = requestAnimationFrame(render)

    return () => {
      if (rafId) cancelAnimationFrame(rafId)
      io.disconnect()
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
      tubeGeo.dispose()
      capGeo.dispose()
      balloonMat.dispose()
      envMap.dispose()
      renderer.dispose()
    }
  }, [progressRef])

  return (
    <div
      ref={wrapRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[5] overflow-hidden"
    >
      <canvas ref={canvasRef} className="size-full" />
    </div>
  )
}
