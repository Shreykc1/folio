'use client'

import { useEffect, useRef } from 'react'
import { usePathname } from 'next/navigation'
import * as THREE from 'three'
import { gsap } from 'gsap'
import { motionState, prefersReducedMotion } from '@/lib/motion'

const vertex = /* glsl */ `
  uniform vec2 uVelocity;
  uniform float uHover;
  uniform vec2 uMouse;
  varying vec2 vUv;
  varying float vBulge;
  const float PI = 3.14159265;

  void main() {
    vUv = uv;
    vec4 world = modelMatrix * vec4(position, 1.0);
    // film bends against the direction of travel
    world.y += sin(uv.x * PI) * uVelocity.y;
    world.x -= sin(uv.y * PI) * uVelocity.x;
    float d = distance(uv, uMouse);
    float bulge = smoothstep(0.55, 0.0, d) * uHover;
    world.z += bulge * 36.0;
    vBulge = bulge;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`

const fragment = /* glsl */ `
  uniform sampler2D uTexture;
  uniform vec2 uPlane;
  uniform vec2 uImage;
  uniform float uReveal;
  uniform float uHover;
  uniform vec2 uMouse;
  uniform float uTime;
  uniform float uShift;
  varying vec2 vUv;
  varying float vBulge;

  vec2 cover(vec2 uv) {
    vec2 ratio = vec2(
      min((uPlane.x / uPlane.y) / (uImage.x / uImage.y), 1.0),
      min((uPlane.y / uPlane.x) / (uImage.y / uImage.x), 1.0)
    );
    return uv * ratio + (1.0 - ratio) * 0.5;
  }

  void main() {
    vec2 uv = vUv;
    // reveal: image settles from a slight zoom
    uv = (uv - 0.5) * (1.0 - 0.18 * (1.0 - uReveal)) + 0.5;

    vec2 toMouse = vUv - uMouse;
    float dist = length(toMouse);
    float ripple = sin(dist * 34.0 - uTime * 3.2) * 0.006 * uHover * smoothstep(0.6, 0.0, dist);
    uv += normalize(toMouse + 0.0001) * ripple;

    vec2 c = cover(uv);
    float s = uShift + uHover * 0.0025;
    float r = texture2D(uTexture, c + vec2(s, 0.0)).r;
    float g = texture2D(uTexture, c).g;
    float b = texture2D(uTexture, c - vec2(s, 0.0)).b;
    vec3 col = vec3(r, g, b);
    col += vBulge * 0.05;

    // wipe upward with a soft wavy edge
    float edge = uReveal * 1.25 - 0.12 + sin(vUv.x * 9.0 + uTime) * 0.02;
    float alpha = smoothstep(edge, edge - 0.12, 1.0 - vUv.y);
    gl_FragColor = vec4(col, alpha);
  }
`

type Plane = {
  el: HTMLElement
  img: HTMLImageElement
  mesh: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>
  axis: 'x' | 'y'
  revealed: boolean
  lastX: number
  velX: number
  cleanup: () => void
}

export function GLStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const pathname = usePathname()
  const api = useRef<{ scan: () => void } | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || prefersReducedMotion()) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
    renderer.outputColorSpace = THREE.SRGBColorSpace

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(45, 1, 10, 2000)
    const geometry = new THREE.PlaneGeometry(1, 1, 24, 24)
    const loader = new THREE.TextureLoader()
    const planes = new Map<HTMLElement, Plane>()
    const textures = new Map<string, THREE.Texture>()
    let width = 0
    let height = 0
    let smoothV = 0

    const resize = () => {
      width = window.innerWidth
      height = window.innerHeight
      const dist = 800
      camera.position.z = dist
      camera.fov = 2 * Math.atan(height / 2 / dist) * (180 / Math.PI)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      renderer.setSize(width, height, false)
    }
    resize()

    const getTexture = (src: string) => {
      let tex = textures.get(src)
      if (!tex) {
        tex = loader.load(src, (t) => {
          t.needsUpdate = true
        })
        tex.colorSpace = THREE.SRGBColorSpace
        tex.minFilter = THREE.LinearFilter
        tex.generateMipmaps = false
        textures.set(src, tex)
      }
      return tex
    }

    const add = (el: HTMLElement) => {
      const img = el.querySelector('img')
      if (!img || planes.has(el)) return
      const src = img.currentSrc || img.src
      const texture = getTexture(src)
      const material = new THREE.ShaderMaterial({
        vertexShader: vertex,
        fragmentShader: fragment,
        transparent: true,
        uniforms: {
          uTexture: { value: texture },
          uPlane: { value: new THREE.Vector2(1, 1) },
          uImage: { value: new THREE.Vector2(img.naturalWidth || 16, img.naturalHeight || 10) },
          uReveal: { value: 0 },
          uHover: { value: 0 },
          uMouse: { value: new THREE.Vector2(0.5, 0.5) },
          uVelocity: { value: new THREE.Vector2(0, 0) },
          uTime: { value: 0 },
          uShift: { value: 0 },
        },
      })
      const setImageSize = () => {
        material.uniforms.uImage.value.set(img.naturalWidth || 16, img.naturalHeight || 10)
      }
      if (img.complete) setImageSize()
      else img.addEventListener('load', setImageSize, { once: true })

      const mesh = new THREE.Mesh(geometry, material)
      scene.add(mesh)

      const onEnter = () => gsap.to(material.uniforms.uHover, { value: 1, duration: 0.8, ease: 'expo.out' })
      const onLeave = () => gsap.to(material.uniforms.uHover, { value: 0, duration: 0.8, ease: 'expo.out' })
      const onMove = (e: PointerEvent) => {
        const r = el.getBoundingClientRect()
        gsap.to(material.uniforms.uMouse.value, {
          x: (e.clientX - r.left) / r.width,
          y: 1 - (e.clientY - r.top) / r.height,
          duration: 0.6,
          ease: 'expo.out',
        })
      }
      const hoverTarget = (el.closest('[data-gl-hover]') as HTMLElement) || el
      hoverTarget.addEventListener('pointerenter', onEnter)
      hoverTarget.addEventListener('pointerleave', onLeave)
      el.addEventListener('pointermove', onMove)

      const plane: Plane = {
        el,
        img,
        mesh,
        axis: el.dataset.glAxis === 'x' ? 'x' : 'y',
        revealed: false,
        lastX: el.getBoundingClientRect().left,
        velX: 0,
        cleanup: () => {
          hoverTarget.removeEventListener('pointerenter', onEnter)
          hoverTarget.removeEventListener('pointerleave', onLeave)
          el.removeEventListener('pointermove', onMove)
          img.removeEventListener('load', setImageSize)
          gsap.killTweensOf(material.uniforms.uHover)
          gsap.killTweensOf(material.uniforms.uReveal)
          scene.remove(mesh)
          material.dispose()
        },
      }
      planes.set(el, plane)
      io.observe(el)
    }

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const p = planes.get(entry.target as HTMLElement)
          if (!p || p.revealed || !entry.isIntersecting) continue
          p.revealed = true
          gsap.to(p.mesh.material.uniforms.uReveal, { value: 1, duration: 1.6, ease: 'expo.out', delay: 0.05 })
        }
      },
      { threshold: 0.15 },
    )

    const scan = () => {
      const els = new Set(Array.from(document.querySelectorAll<HTMLElement>('[data-gl]')))
      for (const [el, p] of planes) {
        if (!els.has(el) || !el.isConnected) {
          io.unobserve(el)
          p.cleanup()
          planes.delete(el)
        }
      }
      els.forEach(add)
    }
    api.current = { scan }
    scan()
    document.documentElement.classList.add('gl-ready')

    const clock = new THREE.Clock()
    const render = () => {
      const t = clock.getElapsedTime()
      smoothV += (gsap.utils.clamp(-60, 60, motionState.velocity) - smoothV) * 0.12
      for (const [el, p] of planes) {
        if (!el.isConnected || !el.hasAttribute('data-gl')) {
          io.unobserve(el)
          p.cleanup()
          planes.delete(el)
          continue
        }
        const r = p.el.getBoundingClientRect()
        const visible = r.bottom > -100 && r.top < height + 100 && r.right > -100 && r.left < width + 100
        p.mesh.visible = visible && r.width > 0
        const dx = r.left - p.lastX
        p.lastX = r.left
        p.velX += (gsap.utils.clamp(-80, 80, dx) - p.velX) * 0.12
        if (!p.mesh.visible) continue
        p.mesh.scale.set(r.width, r.height, 1)
        p.mesh.position.set(r.left + r.width / 2 - width / 2, -(r.top + r.height / 2) + height / 2, 0)
        const u = p.mesh.material.uniforms
        u.uPlane.value.set(r.width, r.height)
        u.uTime.value = t
        if (p.axis === 'x') {
          u.uVelocity.value.set(p.velX * 0.9, 0)
          u.uShift.value = Math.abs(p.velX) * 0.00012
        } else {
          u.uVelocity.value.set(0, smoothV * 1.1)
          u.uShift.value = Math.abs(smoothV) * 0.00009
        }
      }
      renderer.render(scene, camera)
    }
    gsap.ticker.add(render)

    const onLost = (e: Event) => {
      e.preventDefault()
      document.documentElement.classList.remove('gl-ready')
    }
    const onRestored = () => document.documentElement.classList.add('gl-ready')
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)
    window.addEventListener('resize', resize)

    return () => {
      gsap.ticker.remove(render)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
      io.disconnect()
      for (const p of planes.values()) p.cleanup()
      planes.clear()
      textures.forEach((t) => t.dispose())
      geometry.dispose()
      renderer.dispose()
      document.documentElement.classList.remove('gl-ready')
      api.current = null
    }
  }, [])

  useEffect(() => {
    const id = window.setTimeout(() => api.current?.scan(), 60)
    return () => window.clearTimeout(id)
  }, [pathname])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] h-full w-full"
    />
  )
}
