'use client'

import { View } from '@react-three/drei'
import { Canvas, useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Studio } from './Scene'

function Clear() {
  useFrame(({ gl }) => {
    gl.setScissorTest(false)
    gl.clear(true, true)
  }, 1)
  return null
}

export default function Canvas3D() {
  return (
    <Canvas
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05, powerPreference: 'high-performance' }}
      style={{ position: 'fixed', inset: 0, width: '100vw', height: '100vh', zIndex: 1, pointerEvents: 'none' }}
      events={undefined}
    >
      <Studio />
      <Clear />
      <View.Port />
    </Canvas>
  )
}
