'use client'

import { PerspectiveCamera, View } from '@react-three/drei'
import { useFrame, useThree } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { frame, ShareEnv, Warm } from './Scene'
import type { DialId } from './textures'
import { Watch } from './Watch'

const { damp } = THREE.MathUtils

function Pose({ dial, serif, strap, hover }: { dial: DialId; serif: string; strap: [string, string]; hover: { current: boolean } }) {
  const g = useRef<THREE.Group>(null)
  const clock = useRef<number | null>(610)
  const camera = useThree((s) => s.camera)

  useFrame((_, dt) => {
    const w = g.current
    if (!w) return
    const { vw, vh } = frame(camera)
    w.scale.setScalar((vw * 0.33) / 1.03)
    w.rotation.y = damp(w.rotation.y, hover.current ? 0.28 : -0.22, 5, dt)
    w.rotation.x = damp(w.rotation.x, hover.current ? 0.02 : 0.12, 5, dt)
    w.position.y = damp(w.position.y, hover.current ? vh * 0.02 : 0, 5, dt)
  })

  return (
    <group ref={g} rotation={[0.12, -0.22, 0]}>
      <Watch dial={dial} serif={serif} clock={clock} strapTone={strap} />
    </group>
  )
}

export default function Edition(props: { dial: DialId; serif: string; strap: [string, string]; hover: { current: boolean } }) {
  return (
    <View index={2} className="absolute inset-0">
      <PerspectiveCamera makeDefault position={[0, 0, 12]} fov={26} />
      <ShareEnv />
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 6, 6]} intensity={2} />
      <directionalLight position={[-6, -2, 3]} intensity={0.5} color="#ffe6d6" />
      <Pose {...props} />
      <Warm />
    </View>
  )
}
