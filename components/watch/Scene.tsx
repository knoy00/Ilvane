'use client'

import { Environment, Lightformer, PerspectiveCamera, View } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useLayoutEffect, useRef } from 'react'
import * as THREE from 'three'
import { scroll } from './scroll'
import type { DialId } from './textures'
import { type Layer, Watch } from './Watch'

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v))
const { damp, lerp } = THREE.MathUtils

function useMouse() {
  const mouse = useRef({ x: 0, y: 0 })
  useEffect(() => {
    const move = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouse.current.y = (e.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', move, { passive: true })
    return () => window.removeEventListener('pointermove', move)
  }, [])
  return mouse
}

function CursorLight({ night = false }: { night?: boolean }) {
  const light = useRef<THREE.DirectionalLight>(null)
  const mouse = useMouse()
  useFrame((_, dt) => {
    const l = light.current
    if (!l) return
    l.position.x = damp(l.position.x, mouse.current.x * 8, 3, dt)
    l.position.y = damp(l.position.y, -mouse.current.y * 6 + 2, 3, dt)
    if (night) l.intensity = 2.2 * (1 - 0.9 * Math.min(1, scroll.n * 1.3))
  })
  return <directionalLight ref={light} position={[3, 5, 6]} intensity={2.2} />
}

export function frame(camera: THREE.Camera) {
  const c = camera as THREE.PerspectiveCamera
  const vh = 2 * Math.tan(THREE.MathUtils.degToRad(c.fov / 2)) * c.position.z
  return { vh, vw: vh * c.aspect, wide: typeof window !== 'undefined' && window.innerWidth >= 1024 }
}

function HeroRig({ dial, serif }: { dial: DialId; serif: string }) {
  const g = useRef<THREE.Group>(null)
  const camera = useThree((s) => s.camera)
  const mouse = useMouse()
  const smooth = useRef(0)
  const turn = useRef({ x: 0, y: 0 })
  const born = useRef<number | null>(null)

  useFrame((state, dt) => {
    const w = g.current
    if (!w) return
    if (born.current === null) born.current = state.clock.elapsedTime
    const intro = ease(clamp((state.clock.elapsedTime - born.current) / 1.8))

    smooth.current = damp(smooth.current, scroll.p, scroll.reduced ? 100 : 6, dt)
    const p = ease(smooth.current)

    const { vh, vw, wide } = frame(camera)
    const startScale = (wide ? Math.min(vh * 0.2, vw * 0.13) : Math.min(vh * 0.13, vw * 0.3)) / 1.03
    const start = new THREE.Vector3(wide ? vw * 0.2 : 0, wide ? -0.05 : -vh * 0.21, 0)
    const endScale = (wide ? Math.min(vh * 0.36, vw * 0.3) : Math.min(vh * 0.3, vw * 0.46)) / 1.03
    const end = new THREE.Vector3(0, vh * (wide ? 0.1 : 0.12), 0)

    turn.current.x = damp(turn.current.x, scroll.drag.x, scroll.drag.active ? 14 : 4, dt)
    turn.current.y = damp(turn.current.y, scroll.drag.y, scroll.drag.active ? 14 : 4, dt)

    const t = state.clock.elapsedTime
    const idle = scroll.reduced ? 0 : 1 - p
    w.position.lerpVectors(start, end, p)
    w.position.y += Math.sin(t * 0.9) * 0.05 * idle * vh * 0.12 - (1 - intro) * 0.4
    w.scale.setScalar(lerp(startScale, endScale, p) * (0.9 + 0.1 * intro))

    const swing = Math.sin(p * Math.PI) * 0.85
    w.rotation.set(
      lerp(0.16, -0.32, p) + mouse.current.y * 0.12 * idle + turn.current.y,
      -0.18 + 0.18 * p + swing + mouse.current.x * 0.22 * idle - (1 - intro) * 0.9 + turn.current.x,
      lerp(0, -Math.PI / 2, p),
    )
  })

  return (
    <group ref={g}>
      <Watch dial={dial} serif={serif} />
    </group>
  )
}

const v = new THREE.Vector3()

function ExplodeRig({ dial, serif }: { dial: DialId; serif: string }) {
  const g = useRef<THREE.Group>(null)
  const explode = useRef(0)
  const smooth = useRef(0)
  const anchors = useRef<Partial<Record<Layer, THREE.Object3D | null>>>({})
  const camera = useThree((s) => s.camera)

  useFrame((state, dt) => {
    const w = g.current
    if (!w) return
    smooth.current = damp(smooth.current, scroll.x, scroll.reduced ? 100 : 5, dt)
    const x = smooth.current
    explode.current = ease(clamp((x - 0.12) / 0.55))
    const { vh, vw, wide } = frame(camera)
    const s = (wide ? Math.min(vh * 0.2, vw * 0.14) : Math.min(vh * 0.15, vw * 0.2)) / 1.03
    w.scale.setScalar(s)
    w.position.set(wide ? vw * 0.12 : vw * 0.06, wide ? 0 : -vh * 0.08, 0)
    const t = state.clock.elapsedTime
    w.rotation.set(lerp(0.05, 0.42, explode.current) + Math.sin(t * 0.4) * 0.03, lerp(-0.1, -0.95, explode.current) + Math.sin(t * 0.3) * 0.04, lerp(0, 0.12, explode.current))

    const box = scroll.labelBox
    if (!box) return
    w.updateMatrixWorld()
    const width = box.clientWidth
    const height = box.clientHeight
    const shown = String(clamp((explode.current - 0.55) * 3))
    ;(Object.keys(anchors.current) as Layer[]).forEach((l) => {
      const a = anchors.current[l]
      const el = scroll.labels[l]
      if (!a || !el) return
      a.getWorldPosition(v).project(camera)
      el.style.transform = `translate3d(${((v.x + 1) / 2) * width}px, ${((1 - v.y) / 2) * height}px, 0)`
      el.style.opacity = shown
    })
  })

  return (
    <group ref={g}>
      <Watch dial={dial} serif={serif} explode={explode} strap={false} anchors={anchors} />
    </group>
  )
}

function NightRig({ dial, serif }: { dial: DialId; serif: string }) {
  const g = useRef<THREE.Group>(null)
  const smooth = useRef(0)
  const lume = useRef(0)
  const clock = useRef<number | null>(360)
  const camera = useThree((s) => s.camera)
  const scene = useThree((s) => s.scene)

  useFrame((state, dt) => {
    const w = g.current
    if (!w) return
    smooth.current = damp(smooth.current, scroll.n, scroll.reduced ? 100 : 5, dt)
    const n = smooth.current
    clock.current = 360 + 360 * clamp(n / 0.9)
    const dark = clamp((n - 0.15) / 0.6)
    scene.environmentIntensity = lerp(1, 0.05, ease(dark))
    lume.current = ease(clamp((n - 0.4) / 0.45))

    const { vh, vw, wide } = frame(camera)
    w.scale.setScalar((wide ? Math.min(vh * 0.27, vw * 0.18) : Math.min(vh * 0.17, vw * 0.36)) / 1.03)
    w.position.set(wide ? vw * 0.16 : 0, wide ? -vh * 0.02 : -vh * 0.12, 0)
    const t = state.clock.elapsedTime
    w.rotation.set(0.22 + Math.sin(t * 0.5) * 0.02, lerp(-0.45, 0.3, n) + Math.sin(t * 0.35) * 0.03, lerp(0.08, -0.06, n))
  })

  return (
    <group ref={g}>
      <Watch dial={dial} serif={serif} lume={lume} clock={clock} />
    </group>
  )
}

export function Studio() {
  return (
    <Environment resolution={256} frames={1}>
      <color attach="background" args={['#f4f2ee']} />
      <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[10, 2, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={4} position={[-5, 1, 1]} scale={[2, 8, 1]} rotation-y={Math.PI / 2} />
      <Lightformer form="rect" intensity={2} position={[5, -1, 1]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2} color="#ffd8c2" />
      <Lightformer form="ring" intensity={2} position={[0, 0, 6]} scale={3} />
      <Lightformer form="rect" intensity={0.6} position={[0, -5, 0]} scale={[10, 2, 1]} rotation-x={-Math.PI / 2} color="#20140f" />
    </Environment>
  )
}

export function ShareEnv() {
  const scene = useThree((s) => s.scene)
  const root = useThree((s) => s.previousRoot)
  const sync = () => {
    const env = root?.getState().scene.environment ?? null
    if (scene.environment !== env) scene.environment = env
  }
  useLayoutEffect(sync)
  useFrame(sync)
  return null
}

export function Warm() {
  const { gl, scene, camera } = useThree()
  useEffect(() => {
    const id = setTimeout(() => {
      scene.traverse((o) => {
        const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined
        if (m?.map) gl.initTexture(m.map)
      })
      gl.compileAsync(scene, camera).catch(() => {})
    }, 50)
    return () => clearTimeout(id)
  }, [gl, scene, camera])
  return null
}

export default function Scene({ dial, serif, mode = 'hero' }: { dial: DialId; serif: string; mode?: 'hero' | 'explode' | 'night' }) {
  return (
    <View index={2} className="absolute inset-0">
      <PerspectiveCamera makeDefault position={[0, 0, 12]} fov={28} />
      <ShareEnv />
      <ambientLight intensity={0.25} />
      <CursorLight night={mode === 'night'} />
      <directionalLight position={[-6, -2, 3]} intensity={0.5} color="#ffe6d6" />
      {mode === 'hero' && <HeroRig dial={dial} serif={serif} />}
      {mode === 'explode' && <ExplodeRig dial={dial} serif={serif} />}
      {mode === 'night' && <NightRig dial={dial} serif={serif} />}
      <Warm />
    </View>
  )
}
