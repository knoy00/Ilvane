'use client'

import { RoundedBox } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Movement } from './Movement'
import { dialTexture, type DialId, glowTexture, strapTexture } from './textures'

export const GOLD = '#e8b59a'

function lathe(points: [number, number][], segments = 128) {
  const g = new THREE.LatheGeometry(
    points.map(([r, z]) => new THREE.Vector2(r, z)),
    segments,
  )
  g.rotateX(Math.PI / 2)
  return g
}

function handShape(length: number, width: number, tail: number) {
  const s = new THREE.Shape()
  s.moveTo(0, -tail)
  s.lineTo(width, 0.06)
  s.lineTo(0, length)
  s.lineTo(-width, 0.06)
  s.closePath()
  return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.004, bevelSegments: 2 })
}

function strapGeometry() {
  const L = 2.3
  const g = new THREE.BoxGeometry(0.96, L, 0.09, 6, 80, 1)
  g.translate(0, L / 2, 0)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const t = p.getY(i) / L
    p.setX(i, p.getX(i) * (1 - 0.2 * t))
    p.setZ(i, p.getZ(i) - 1.5 * t * t)
    p.setY(i, p.getY(i) - 0.45 * t * t)
  }
  g.computeVertexNormals()
  return g
}

const ease = (t: number) => 1 - (1 - t) ** 4

const LUME_DAY = new THREE.Color('#ece6d3')
const LUME_NIGHT = new THREE.Color('#7dffb4')

function lumeShape(length: number, width: number) {
  const s = new THREE.Shape()
  s.moveTo(0, 0.1)
  s.lineTo(width, 0.16)
  s.lineTo(0, length)
  s.lineTo(-width, 0.16)
  s.closePath()
  return new THREE.ShapeGeometry(s)
}

export type Layer = 'crystal' | 'hands' | 'dial' | 'case' | 'movement' | 'back'
const SPREAD: Record<Layer, number> = { crystal: 1.6, hands: 1.0, dial: 0.45, case: 0, movement: -0.75, back: -1.5 }

export const LABEL_UP: Record<Layer, boolean> = { crystal: true, hands: false, dial: true, case: false, movement: true, back: false }

export const LABELS: Record<Layer, string> = {
  crystal: 'Sapphire crystal, domed, in a polished gold bezel',
  hands: 'Dauphine hands, cut from solid rose gold',
  dial: 'Sunburst dial with eleven applied indices',
  case: '18k rose gold case, 41 mm across',
  movement: 'Calibre IL-01, 212 parts, 72 hour reserve',
  back: 'Sapphire caseback, signed by its watchmaker',
}

type Props = {
  dial: DialId
  serif: string
  explode?: { current: number }
  strap?: boolean
  anchors?: { current: Partial<Record<Layer, THREE.Object3D | null>> }
  lume?: { current: number }
  clock?: { current: number | null }
  strapTone?: [string, string]
}

export function Watch({ dial, serif, explode, strap = true, anchors, lume, clock, strapTone }: Props) {
  const hour = useRef<THREE.Group>(null)
  const minute = useRef<THREE.Group>(null)
  const second = useRef<THREE.Group>(null)
  const layers = useRef<Partial<Record<Layer, THREE.Group | null>>>({})
  const born = useRef<number | null>(null)

  const geo = useMemo(
    () => ({
      case: lathe([
        [0.78, -0.24],
        [0.9, -0.26],
        [0.98, -0.18],
        [1.02, -0.07],
        [1.025, 0.04],
        [1.0, 0.12],
        [0.965, 0.155],
      ]),
      caseInner: lathe([
        [0.965, 0.155],
        [0.87, 0.14],
        [0.87, -0.22],
        [0.78, -0.24],
      ]),
      bezel: lathe([
        [0.965, 0.15],
        [0.975, 0.18],
        [0.955, 0.215],
        [0.91, 0.232],
        [0.875, 0.225],
        [0.862, 0.2],
        [0.86, 0.1],
      ]),
      back: lathe([
        [0.5, -0.3],
        [0.8, -0.3],
        [0.9, -0.26],
        [0.86, -0.23],
        [0.55, -0.27],
      ]),
      crystal: new THREE.SphereGeometry(2.6, 96, 8, 0, Math.PI * 2, 0, Math.asin(0.87 / 2.6)),
      hour: handShape(0.43, 0.045, 0.07),
      minute: handShape(0.68, 0.038, 0.08),
      hourLume: lumeShape(0.36, 0.02),
      minuteLume: lumeShape(0.6, 0.016),
      strap: strapGeometry(),
    }),
    [],
  )

  const dialMap = useMemo(() => dialTexture(dial, serif), [dial, serif])
  const [tone, stitch] = strapTone ?? ['#2a1d17', '#c9a98c']
  const strapMap = useMemo(() => strapTexture(tone, stitch), [tone, stitch])

  const gold = useMemo(() => new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: 0.18, clearcoat: 0.4, clearcoatRoughness: 0.1, side: THREE.DoubleSide }), [])
  const brushed = useMemo(() => new THREE.MeshPhysicalMaterial({ color: GOLD, metalness: 1, roughness: 0.34, side: THREE.DoubleSide }), [])
  const lumeMat = useMemo(() => new THREE.MeshBasicMaterial({ color: LUME_DAY.clone(), toneMapped: false }), [])
  const haloMat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: glowTexture(), color: LUME_NIGHT.clone(), transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    [],
  )
  const glass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.1, roughness: 0, clearcoat: 1, envMapIntensity: 2.2, depthWrite: false, side: THREE.DoubleSide }), [])

  const indices = useMemo(() => {
    const out: { x: number; y: number; r: number; w: number }[] = []
    for (let h = 0; h < 12; h++) {
      if (h === 6) continue
      const a = (h / 12) * Math.PI * 2
      const radius = 0.62
      if (h === 0) [-0.032, 0.032].forEach((dx) => out.push({ x: dx, y: radius, r: 0, w: 0.026 }))
      else out.push({ x: Math.sin(a) * radius, y: Math.cos(a) * radius, r: -a, w: 0.03 })
    }
    return out
  }, [])

  useFrame((state) => {
    if (born.current === null) born.current = state.clock.elapsedTime
    const k = ease(Math.min(1, (state.clock.elapsedTime - born.current) / 2.6))
    const now = new Date()
    const s = now.getSeconds() + now.getMilliseconds() / 1000
    const real = ((now.getHours() % 12) * 60 + now.getMinutes() + s / 60) % 720
    const from = 610
    const shown = clock?.current != null ? clock.current : from + (((real - from) % 720) + 720) % 720 * k

    const glow = lume?.current ?? 0
    lumeMat.color.copy(LUME_DAY).lerp(LUME_NIGHT, Math.min(1, glow * 1.4)).multiplyScalar(1 + glow * 0.6)
    haloMat.opacity = glow * 0.85
    if (hour.current) hour.current.rotation.z = -(shown / 720) * Math.PI * 2
    if (minute.current) minute.current.rotation.z = -((shown % 60) / 60) * Math.PI * 2
    if (second.current) second.current.rotation.z = -(Math.floor(s * 8) / 8 / 60) * Math.PI * 2

    const e = explode?.current ?? 0
    ;(Object.keys(SPREAD) as Layer[]).forEach((l) => {
      const g = layers.current[l]
      if (g) g.position.z = SPREAD[l] * e
    })
  })

  const layer = (name: Layer, children: React.ReactNode, z = 0) => (
    <group ref={(g) => void (layers.current[name] = g)}>
      {children}
      {anchors && <object3D ref={(o) => void (anchors.current[name] = o)} position={[0, LABEL_UP[name] ? 1.08 : -1.08, z]} />}
    </group>
  )

  return (
    <group>
      {layer(
        'back',
        <>
          <mesh geometry={geo.back} material={gold} />
          <mesh position={[0, 0, -0.27]} material={glass}>
            <circleGeometry args={[0.6, 64]} />
          </mesh>
        </>,
        -0.28,
      )}

      {explode && layer('movement', <Movement />, -0.18)}

      {layer(
        'case',
        <>
          <mesh geometry={geo.case} material={brushed} />
          <mesh geometry={geo.caseInner} material={brushed} />
          {[
            [0.54, 1],
            [-0.54, 1],
            [0.54, -1],
            [-0.54, -1],
          ].map(([x, y]) => (
            <RoundedBox key={`${x}${y}`} args={[0.13, 0.46, 0.17]} radius={0.05} smoothness={4} position={[x, y, -0.06]} rotation={[y > 0 ? 0.18 : -0.18, 0, 0]} material={gold} />
          ))}
          <group position={[1.07, 0, -0.02]} rotation={[0, 0, Math.PI / 2]}>
            <mesh material={brushed}>
              <cylinderGeometry args={[0.05, 0.05, 0.08, 24]} />
            </mesh>
            <mesh position={[0, -0.08, 0]} material={gold}>
              <cylinderGeometry args={[0.095, 0.095, 0.1, 36]} />
            </mesh>
            {Array.from({ length: 18 }, (_, i) => (
              <mesh key={i} position={[Math.cos((i / 18) * Math.PI * 2) * 0.095, -0.08, Math.sin((i / 18) * Math.PI * 2) * 0.095]} material={gold}>
                <boxGeometry args={[0.012, 0.1, 0.012]} />
              </mesh>
            ))}
          </group>
          {strap &&
            [0, Math.PI].map((r) => (
              <mesh key={r} geometry={geo.strap} position={[0, r ? -1.12 : 1.12, -0.1]} rotation={[0, 0, r]}>
                <meshStandardMaterial map={strapMap} roughness={0.62} metalness={0} />
              </mesh>
            ))}
        </>,
        0,
      )}

      {layer(
        'dial',
        <>
          <mesh position={[0, 0, 0.1]}>
            <circleGeometry args={[0.862, 128]} />
            <meshPhysicalMaterial map={dialMap} metalness={dial === 'ivory' ? 0.05 : 0.35} roughness={dial === 'ivory' ? 0.5 : 0.32} clearcoat={dial === 'ivory' ? 0.35 : 0.6} clearcoatRoughness={0.2} side={THREE.DoubleSide} />
          </mesh>
          {indices.map((p, i) => (
            <group key={i} position={[p.x, p.y, 0.115]} rotation={[0, 0, p.r]}>
              <RoundedBox args={[p.w, 0.15, 0.025]} radius={0.006} smoothness={2} material={gold} />
              <mesh position={[0, 0, 0.0131]} material={lumeMat}>
                <planeGeometry args={[p.w * 0.5, 0.115]} />
              </mesh>
              {lume && (
                <mesh position={[0, 0, 0.016]} material={haloMat}>
                  <planeGeometry args={[0.16, 0.3]} />
                </mesh>
              )}
            </group>
          ))}
        </>,
        0.1,
      )}

      {layer(
        'hands',
        <>
          <group ref={hour} position={[0, 0, 0.13]}>
            <mesh geometry={geo.hour} material={gold} />
            <mesh geometry={geo.hourLume} position={[0, 0, 0.0135]} material={lumeMat} />
            {lume && (
              <mesh position={[0, 0.23, 0.016]} material={haloMat}>
                <planeGeometry args={[0.16, 0.48]} />
              </mesh>
            )}
          </group>
          <group ref={minute} position={[0, 0, 0.15]}>
            <mesh geometry={geo.minute} material={gold} />
            <mesh geometry={geo.minuteLume} position={[0, 0, 0.0135]} material={lumeMat} />
            {lume && (
              <mesh position={[0, 0.35, 0.016]} material={haloMat}>
                <planeGeometry args={[0.15, 0.7]} />
              </mesh>
            )}
          </group>
          <mesh position={[0, 0, 0.165]} rotation={[Math.PI / 2, 0, 0]} material={gold}>
            <cylinderGeometry args={[0.03, 0.03, 0.03, 24]} />
          </mesh>
          <group ref={second} position={[0, -0.378, 0.118]}>
            <mesh position={[0, 0.06, 0]} material={gold}>
              <boxGeometry args={[0.008, 0.2, 0.006]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={gold}>
              <cylinderGeometry args={[0.014, 0.014, 0.012, 16]} />
            </mesh>
          </group>
        </>,
        0.14,
      )}

      {layer(
        'crystal',
        <>
          <mesh geometry={geo.bezel} material={gold} />
          <mesh geometry={geo.crystal} position={[0, 0, 0.225 - 2.6]} rotation={[Math.PI / 2, 0, 0]} renderOrder={2} material={glass} />
        </>,
        0.22,
      )}
    </group>
  )
}
