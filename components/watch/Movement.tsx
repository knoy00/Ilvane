'use client'

import { useFrame } from '@react-three/fiber'
import { useMemo, useRef } from 'react'
import * as THREE from 'three'

function gear(r: number, teeth: number, depth = 0.02) {
  const s = new THREE.Shape()
  const steps = teeth * 4
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2
    const rr = i % 4 < 2 ? r : r * 0.9
    const x = Math.cos(a) * rr
    const y = Math.sin(a) * rr
    if (i === 0) s.moveTo(x, y)
    else s.lineTo(x, y)
  }
  if (r > 0.12) {
    for (let k = 0; k < 4; k++) {
      const h = new THREE.Path()
      const a0 = (k / 4) * Math.PI * 2 + 0.2
      const a1 = a0 + Math.PI / 2 - 0.4
      h.absarc(0, 0, r * 0.72, a0, a1, false)
      h.absarc(0, 0, r * 0.3, a1, a0, true)
      s.holes.push(h)
    }
  }
  const hole = new THREE.Path()
  hole.absarc(0, 0, Math.min(0.02, r * 0.15), 0, Math.PI * 2, true)
  s.holes.push(hole)
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 24 })
}

function bridge(points: [number, number][], width: number) {
  const curve = new THREE.CatmullRomCurve3(points.map(([x, y]) => new THREE.Vector3(x, y, 0)))
  const pts = curve.getPoints(40)
  const left: THREE.Vector2[] = []
  const right: THREE.Vector2[] = []
  pts.forEach((p, i) => {
    const n = pts[Math.min(i + 1, pts.length - 1)].clone().sub(pts[Math.max(i - 1, 0)]).normalize()
    const off = new THREE.Vector2(-n.y, n.x).multiplyScalar(width / 2)
    left.push(new THREE.Vector2(p.x, p.y).add(off))
    right.push(new THREE.Vector2(p.x, p.y).sub(off))
  })
  const s = new THREE.Shape([...left, ...right.reverse()])
  return new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelThickness: 0.008, bevelSize: 0.008, bevelSegments: 2 })
}

const TRAIN = [
  { x: -0.28, y: 0.2, r: 0.26, t: 48, v: 0.25 },
  { x: 0.1, y: 0.33, r: 0.15, t: 30, v: -0.43 },
  { x: 0.3, y: 0.08, r: 0.13, t: 26, v: 0.5 },
  { x: -0.05, y: -0.12, r: 0.11, t: 22, v: -0.6 },
  { x: 0.22, y: -0.28, r: 0.09, t: 18, v: 0.9 },
]

export function Movement() {
  const gears = useRef<(THREE.Mesh | null)[]>([])
  const balance = useRef<THREE.Group>(null)
  const rotor = useRef<THREE.Group>(null)

  const geo = useMemo(
    () => ({
      train: TRAIN.map((g) => gear(g.r, g.t)),
      bridges: [
        bridge([[-0.62, 0.42], [-0.2, 0.58], [0.3, 0.5], [0.6, 0.3]], 0.12),
        bridge([[-0.6, -0.35], [-0.25, -0.5], [0.15, -0.55], [0.45, -0.45]], 0.1),
      ],
    }),
    [],
  )

  const plate = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#d8c4ad', metalness: 0.85, roughness: 0.42 }), [])
  const brass = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#e2b778', metalness: 1, roughness: 0.25 }), [])
  const steel = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#e9e9ea', metalness: 1, roughness: 0.15 }), [])
  const ruby = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#b0102a', roughness: 0.05, clearcoat: 1, metalness: 0 }), [])
  const blued = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#2a49a8', metalness: 0.9, roughness: 0.2 }), [])
  const rotorMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: '#e8b59a', metalness: 1, roughness: 0.2, transparent: true, opacity: 0.92 }), [])

  useFrame((state) => {
    const t = state.clock.elapsedTime
    gears.current.forEach((g, i) => g && (g.rotation.z = t * TRAIN[i].v))
    if (balance.current) balance.current.rotation.z = Math.sin(t * Math.PI * 2 * 2.5) * 2.1
    if (rotor.current) rotor.current.rotation.z = Math.sin(t * 0.35) * 1.4
  })

  return (
    <group position={[0, 0, -0.18]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={plate}>
        <cylinderGeometry args={[0.84, 0.84, 0.06, 96]} />
      </mesh>

      <group position={[0, 0, 0.035]}>
        {geo.train.map((g, i) => (
          <mesh key={i} ref={(m) => void (gears.current[i] = m)} geometry={g} position={[TRAIN[i].x, TRAIN[i].y, 0.01 * (i % 2)]} material={brass} />
        ))}

        {geo.bridges.map((g, i) => (
          <mesh key={i} geometry={g} position={[0, 0, 0.04]} material={steel} />
        ))}

        <group position={[-0.42, -0.3, 0.05]}>
          <group ref={balance}>
            <mesh material={brass}>
              <torusGeometry args={[0.17, 0.014, 12, 64]} />
            </mesh>
            {[0, Math.PI / 2].map((r) => (
              <mesh key={r} rotation={[0, 0, r]} material={brass}>
                <boxGeometry args={[0.34, 0.02, 0.012]} />
              </mesh>
            ))}
            {Array.from({ length: 8 }, (_, i) => (
              <mesh key={i} position={[Math.cos((i / 8) * Math.PI * 2) * 0.17, Math.sin((i / 8) * Math.PI * 2) * 0.17, 0]} material={steel}>
                <sphereGeometry args={[0.018, 12, 12]} />
              </mesh>
            ))}
          </group>
          <mesh position={[0, 0, 0.02]} rotation={[Math.PI / 2, 0, 0]} material={blued}>
            <torusGeometry args={[0.05, 0.004, 6, 32]} />
          </mesh>
          <mesh position={[0, 0, 0.03]} material={ruby}>
            <sphereGeometry args={[0.022, 16, 16]} />
          </mesh>
        </group>

        {[
          [-0.28, 0.2],
          [0.1, 0.33],
          [0.3, 0.08],
          [-0.05, -0.12],
          [0.22, -0.28],
        ].map(([x, y]) => (
          <mesh key={`j${x}${y}`} position={[x, y, 0.085]} material={ruby}>
            <sphereGeometry args={[0.024, 16, 16]} />
          </mesh>
        ))}
        {[
          [-0.58, 0.43],
          [0.56, 0.32],
          [-0.56, -0.36],
          [0.43, -0.46],
        ].map(([x, y]) => (
          <mesh key={`s${x}${y}`} position={[x, y, 0.085]} rotation={[Math.PI / 2, 0, 0]} material={blued}>
            <cylinderGeometry args={[0.032, 0.032, 0.02, 20]} />
          </mesh>
        ))}

        <group ref={rotor} position={[0, 0, 0.14]}>
          <mesh material={rotorMat}>
            <ringGeometry args={[0.32, 0.8, 64, 1, 0.15, Math.PI - 0.3]} />
          </mesh>
          <mesh position={[0, 0.2, 0]} material={rotorMat}>
            <boxGeometry args={[0.06, 0.4, 0.01]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={steel}>
            <cylinderGeometry args={[0.06, 0.06, 0.03, 32]} />
          </mesh>
        </group>
      </group>
    </group>
  )
}
