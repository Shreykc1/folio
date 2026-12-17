'use client'

import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motionState, prefersReducedMotion } from '@/lib/motion'

gsap.registerPlugin(ScrollTrigger)

export type WorkGLTheme = 'emerald' | 'cobalt' | 'obsidian' | 'lavender'

export const WORK_GL_THEMES: Record<
  WorkGLTheme,
  {
    label: string
    isDark: boolean
    fallbackBg: string
    c1: [number, number, number]
    c2: [number, number, number]
    c3: [number, number, number]
    c4: [number, number, number]
    vig: [number, number, number]
  }
> = {
  emerald: {
    label: 'Vibrant Emerald',
    isDark: false,
    fallbackBg: 'bg-emerald',
    c1: [0.0, 0.42, 0.271],
    c2: [0.0, 0.624, 0.404],
    c3: [0.063, 0.769, 0.51],
    c4: [0.482, 0.949, 0.761],
    vig: [0.0, 0.322, 0.208],
  },
  cobalt: {
    label: 'Cobalt Depth',
    isDark: true,
    fallbackBg: 'bg-[#031842]',
    c1: [0.012, 0.094, 0.259],
    c2: [0.004, 0.231, 0.588],
    c3: [0.004, 0.369, 0.878],
    c4: [0.369, 0.651, 1.0],
    vig: [0.008, 0.063, 0.18],
  },
  obsidian: {
    label: 'Obsidian Slate',
    isDark: true,
    fallbackBg: 'bg-[#08090C]',
    c1: [0.031, 0.035, 0.047],
    c2: [0.078, 0.094, 0.133],
    c3: [0.137, 0.173, 0.247],
    c4: [0.231, 0.357, 0.42],
    vig: [0.02, 0.024, 0.031],
  },
  lavender: {
    label: 'Velvet Lavender',
    isDark: true,
    fallbackBg: 'bg-[#1B0E33]',
    c1: [0.106, 0.055, 0.2],
    c2: [0.263, 0.137, 0.478],
    c3: [0.478, 0.322, 0.78],
    c4: [0.8, 0.686, 0.929],
    vig: [0.071, 0.035, 0.137],
  },
}

const VERT = `
attribute vec2 aPos;
void main() {
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`

const FRAG = `
precision mediump float;

uniform float uTime;
uniform vec2 uRes;
uniform vec2 uMouse;
uniform float uScroll;
uniform float uVel;
uniform vec3 uC1;
uniform vec3 uC2;
uniform vec3 uC3;
uniform vec3 uC4;
uniform vec3 uVig;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float v = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.8, -0.6, 0.6, 0.8);
  for (int i = 0; i < 4; i++) {
    v += amp * noise(p);
    p = rot * p * 2.02 + vec2(17.1, 31.7);
    amp *= 0.5;
  }
  return v;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (uv - 0.5) * vec2(aspect, 1.0);

  // Rotate and shift the field with section scroll progress
  float ang = uScroll * 2.2;
  float cs = cos(ang);
  float sn = sin(ang);
  p = mat2(cs, -sn, sn, cs) * p;

  vec2 mouseOff = (uMouse - 0.5) * 0.9;
  float velWarp = uVel * 0.65;
  float t = uTime * 0.34;

  // Domain-warped fbm
  vec2 q = vec2(
    fbm(p * 1.65 + vec2(t, t * 0.75) + mouseOff),
    fbm(p * 1.65 + vec2(-t * 0.65, t * 0.55) + velWarp)
  );
  vec2 r = vec2(
    fbm(p * 2.0 + 2.1 * q + vec2(1.7, 9.2) - mouseOff * 0.75),
    fbm(p * 2.0 + 2.1 * q + vec2(8.3, 2.8) + velWarp * 0.65)
  );
  float f = fbm(p * 1.55 + 1.85 * r);

  // Theme-driven fluid palette
  vec3 col = mix(uC1, uC2, smoothstep(0.18, 0.68, f));

  float waveA = smoothstep(0.32, 0.8, q.x * 0.6 + r.y * 0.55);
  col = mix(col, uC3, waveA * 0.78);

  float waveB = smoothstep(0.45, 0.88, r.x * 0.65 + (1.0 - f) * 0.45);
  col = mix(col, uC4, waveB * 0.58);

  // Subtle vignette keeping bright readable center
  float vig = smoothstep(1.35, 0.2, length((uv - 0.5) * vec2(aspect * 0.85, 1.0)));
  col = mix(uVig, col, 0.72 + 0.28 * vig);

  // Fine organic film grain
  float grain = (hash(gl_FragCoord.xy + fract(uTime) * 100.0) - 0.5) * 0.06;
  col += grain;

  gl_FragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  if (gl.isContextLost()) return null
  const s = gl.createShader(type)
  if (!s) return null
  gl.shaderSource(s, source)
  gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    if (!gl.isContextLost()) {
      console.warn('WorkGL shader error:', gl.getShaderInfoLog(s))
    }
    gl.deleteShader(s)
    return null
  }
  return s
}

export function WorkGL({
  trigger,
  theme = 'emerald',
}: {
  trigger: React.RefObject<HTMLElement | null>
  theme?: WorkGLTheme
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const themeRef = useRef<WorkGLTheme>(theme)
  themeRef.current = theme

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return

    const gl = canvas.getContext('webgl', {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: 'low-power',
    })
    if (!gl || gl.isContextLost()) return

    const vs = compile(gl, gl.VERTEX_SHADER, VERT)
    const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) {
      if (vs) gl.deleteShader(vs)
      if (fs) gl.deleteShader(fs)
      return
    }

    const prog = gl.createProgram()
    if (!prog) {
      gl.deleteShader(vs)
      gl.deleteShader(fs)
      return
    }
    gl.attachShader(prog, vs)
    gl.attachShader(prog, fs)
    gl.linkProgram(prog)
    gl.deleteShader(vs)
    gl.deleteShader(fs)

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('WorkGL link error:', gl.getProgramInfoLog(prog))
      gl.deleteProgram(prog)
      return
    }
    gl.useProgram(prog)

    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)

    const aPos = gl.getAttribLocation(prog, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

    const uTime = gl.getUniformLocation(prog, 'uTime')
    const uRes = gl.getUniformLocation(prog, 'uRes')
    const uMouse = gl.getUniformLocation(prog, 'uMouse')
    const uScroll = gl.getUniformLocation(prog, 'uScroll')
    const uVel = gl.getUniformLocation(prog, 'uVel')
    const uC1 = gl.getUniformLocation(prog, 'uC1')
    const uC2 = gl.getUniformLocation(prog, 'uC2')
    const uC3 = gl.getUniformLocation(prog, 'uC3')
    const uC4 = gl.getUniformLocation(prog, 'uC4')
    const uVig = gl.getUniformLocation(prog, 'uVig')

    const initPalette = WORK_GL_THEMES[themeRef.current]
    const curC1 = [...initPalette.c1]
    const curC2 = [...initPalette.c2]
    const curC3 = [...initPalette.c3]
    const curC4 = [...initPalette.c4]
    const curVig = [...initPalette.vig]

    const lerpVec3 = (cur: number[], target: readonly [number, number, number], k: number) => {
      cur[0] += (target[0] - cur[0]) * k
      cur[1] += (target[1] - cur[1]) * k
      cur[2] += (target[2] - cur[2]) * k
    }

    const resize = () => {
      const scale = Math.min(window.devicePixelRatio || 1, 1.5) * 0.6
      const w = Math.max(1, Math.round((canvas.clientWidth || window.innerWidth) * scale))
      const h = Math.max(1, Math.round((canvas.clientHeight || window.innerHeight) * scale))
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w
        canvas.height = h
      }
      gl.viewport(0, 0, w, h)
      gl.uniform2f(uRes, w, h)
    }
    resize()

    let mx = 0.5
    let my = 0.5
    let tmx = 0.5
    let tmy = 0.5
    let smoothVel = 0
    let scrollP = 0
    let active = true
    const start = performance.now()

    const onPointer = (e: PointerEvent) => {
      tmx = e.clientX / Math.max(window.innerWidth, 1)
      tmy = 1 - e.clientY / Math.max(window.innerHeight, 1)
    }

    const syncBounds = () => {
      const target = trigger.current
      if (!target) return
      const r = target.getBoundingClientRect()
      const vh = window.innerHeight
      if (r.bottom <= 0 || r.top >= vh) {
        wrap.style.visibility = 'hidden'
        return
      }
      wrap.style.visibility = 'visible'
      const top = Math.max(0, r.top)
      const bottom = Math.max(0, vh - r.bottom)
      wrap.style.clipPath = `inset(${top}px 0px ${bottom}px 0px)`
    }
    syncBounds()

    const st = trigger.current
      ? ScrollTrigger.create({
        trigger: trigger.current,
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => {
          scrollP = self.progress
          syncBounds()
        },
      })
      : null

    const ioTarget = trigger.current ?? wrap
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) active = entry.isIntersecting
      },
      { threshold: 0 },
    )
    io.observe(ioTarget)

    const draw = () => {
      if (gl.isContextLost()) return
      mx += (tmx - mx) * 0.06
      my += (tmy - my) * 0.06
      const clampedVel = gsap.utils.clamp(-60, 60, motionState.velocity) / 60
      smoothVel += (clampedVel - smoothVel) * 0.08
      const elapsed = (performance.now() - start) / 1000

      const targetPalette = WORK_GL_THEMES[themeRef.current]
      lerpVec3(curC1, targetPalette.c1, 0.08)
      lerpVec3(curC2, targetPalette.c2, 0.08)
      lerpVec3(curC3, targetPalette.c3, 0.08)
      lerpVec3(curC4, targetPalette.c4, 0.08)
      lerpVec3(curVig, targetPalette.vig, 0.08)

      gl.uniform1f(uTime, elapsed)
      gl.uniform2f(uMouse, mx, my)
      gl.uniform1f(uScroll, scrollP)
      gl.uniform1f(uVel, smoothVel)
      gl.uniform3f(uC1, curC1[0], curC1[1], curC1[2])
      gl.uniform3f(uC2, curC2[0], curC2[1], curC2[2])
      gl.uniform3f(uC3, curC3[0], curC3[1], curC3[2])
      gl.uniform3f(uC4, curC4[0], curC4[1], curC4[2])
      gl.uniform3f(uVig, curVig[0], curVig[1], curVig[2])
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const reduced = prefersReducedMotion()
    draw()

    const tick = () => {
      if (!active || document.hidden) return
      syncBounds()
      draw()
    }

    const onResize = () => {
      resize()
      syncBounds()
    }

    if (!reduced) {
      window.addEventListener('pointermove', onPointer, { passive: true })
      gsap.ticker.add(tick)
    }
    window.addEventListener('resize', onResize)

    return () => {
      window.removeEventListener('resize', onResize)
      if (!reduced) {
        window.removeEventListener('pointermove', onPointer)
        gsap.ticker.remove(tick)
      }
      st?.kill()
      io.disconnect()
      if (!gl.isContextLost()) {
        if (buf) gl.deleteBuffer(buf)
        gl.deleteProgram(prog)
      }
    }
  }, [trigger])

  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
      <canvas ref={canvasRef} className="h-svh w-full" />
    </div>
  )
}
