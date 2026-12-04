import { useRef, useEffect, useState, Suspense, useMemo } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Float } from '@react-three/drei'
import * as THREE from 'three'

function usePhotoTexture(src) {
  const [photoTex, setPhotoTex] = useState({ texture: null, aspect: 1 })

  useEffect(() => {
    if (!src) {
      setPhotoTex({ texture: null, aspect: 1 })
      return
    }
    let mounted = true
    let createdTex = null
    const loader = new THREE.TextureLoader()
    loader.load(
      src,
      (tex) => {
        if (!mounted) {
          tex.dispose()
          return
        }
        tex.colorSpace = THREE.SRGBColorSpace
        const w = tex.image?.width || 1
        const h = tex.image?.height || 1
        createdTex = tex
        setPhotoTex({ texture: tex, aspect: w / h })
      },
      undefined,
      () => {
        if (mounted) setPhotoTex({ texture: null, aspect: 1 })
      }
    )
    return () => {
      mounted = false
      if (createdTex) createdTex.dispose()
    }
  }, [src])

  return photoTex
}

function PastelEnvelope3D({ unsealed, entering, pointerRef, onToggleEnvelope }) {
  const groupRef = useRef()
  const lidRef   = useRef()
  const cardRef  = useRef()
  const sealRef  = useRef()
  const [hovered, setHovered] = useState(false)

  const flapGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-1.38, 0)
    shape.lineTo(1.38, 0)
    shape.lineTo(0, -1.04)
    shape.closePath()
    return new THREE.ExtrudeGeometry(shape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.012,
      bevelSize: 0.012,
      bevelSegments: 2,
    })
  }, [])

  useEffect(() => {
    return () => {
      flapGeo?.dispose()
    }
  }, [flapGeo])

  const isOpen = unsealed || entering

  useFrame((state, delta) => {
    if (!groupRef.current) return
    const t = state.clock.elapsedTime
    const px = pointerRef.current.x * 0.28
    const py = pointerRef.current.y * 0.18

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      Math.sin(t * 0.7) * 0.14 + px,
      delta * 4
    )
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      Math.cos(t * 0.55) * 0.07 - py,
      delta * 4
    )

    if (lidRef.current) {
      lidRef.current.rotation.x = THREE.MathUtils.lerp(
        lidRef.current.rotation.x,
        isOpen ? -Math.PI * 1.12 : (hovered ? -0.22 : 0),
        delta * 5.2
      )
    }

    if (cardRef.current) {
      cardRef.current.position.y = THREE.MathUtils.lerp(cardRef.current.position.y, isOpen ? 1.05 : 0.02, delta * 4.5)
      cardRef.current.position.z = THREE.MathUtils.lerp(cardRef.current.position.z, isOpen ? 0.24 : -0.01, delta * 4.5)
      cardRef.current.rotation.z = THREE.MathUtils.lerp(cardRef.current.rotation.z, isOpen ? 0.04 : 0, delta * 4)
    }

    if (sealRef.current) {
      const targetScale = isOpen ? 0.01 : (hovered ? 1.18 : 1 + Math.sin(t * 3) * 0.06)
      sealRef.current.scale.setScalar(THREE.MathUtils.lerp(sealRef.current.scale.x, targetScale, delta * 7))
    }
  })

  return (
    <group
      ref={groupRef}
      position={[0, 0.2, 0]}
      onPointerOver={e => { e.stopPropagation(); setHovered(true); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { setHovered(false); document.body.style.cursor = 'auto' }}
      onClick={e => { e.stopPropagation(); onToggleEnvelope() }}
    >
      <mesh>
        <boxGeometry args={[2.76, 1.78, 0.12]} />
        <meshStandardMaterial color="#fff1f7" roughness={0.32} metalness={0.05} />
      </mesh>
      <mesh position={[0, 0.03, 0.063]}>
        <planeGeometry args={[2.56, 1.6]} />
        <meshStandardMaterial color="#ede3ff" roughness={0.48} />
      </mesh>
      <mesh ref={cardRef} position={[0, 0.02, -0.01]}>
        <boxGeometry args={[2.28, 1.44, 0.035]} />
        <meshStandardMaterial
          color="#fffbe6"
          emissive={isOpen ? '#ffd8ea' : '#000000'}
          emissiveIntensity={isOpen ? 0.42 : 0}
          roughness={0.35}
        />
      </mesh>
      <mesh position={[0, -0.26, 0.07]}>
        <boxGeometry args={[2.78, 0.2, 0.014]} />
        <meshStandardMaterial color="#ffcae0" roughness={0.28} metalness={0.14} />
      </mesh>
      <group ref={lidRef} position={[0, 0.89, 0.055]}>
        <mesh geometry={flapGeo}>
          <meshStandardMaterial color="#ffe2ee" roughness={0.32} metalness={0.06} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <mesh ref={sealRef} position={[0, -0.1, 0.105]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.06, 32]} />
        <meshStandardMaterial
          color="#f79ec3"
          emissive="#ffa876"
          emissiveIntensity={0.45}
          roughness={0.22}
          metalness={0.3}
        />
      </mesh>
    </group>
  )
}

function PastelBalloon3D({ position, color, scale = 1, speed = 1 }) {
  const ref = useRef()
  useFrame((state) => {
    if (!ref.current) return
    const t = state.clock.elapsedTime * speed
    ref.current.position.y = position[1] + Math.sin(t + position[0]) * 0.25
    ref.current.rotation.z = Math.sin(t * 0.65 + position[2]) * 0.09
  })

  return (
    <group ref={ref} position={position} scale={scale}>
      <mesh>
        <sphereGeometry args={[0.35, 20, 20]} />
        <meshStandardMaterial color={color} roughness={0.2} metalness={0.08} />
      </mesh>
      <mesh position={[0, -0.36, 0]}>
        <coneGeometry args={[0.06, 0.08, 10]} />
        <meshStandardMaterial color={color} roughness={0.3} />
      </mesh>
      <mesh position={[0, -0.8, 0]}>
        <cylinderGeometry args={[0.008, 0.008, 0.85, 6]} />
        <meshStandardMaterial color="#e5c5d8" />
      </mesh>
    </group>
  )
}

function FluffyCloud3D({ position, scale = 1 }) {
  return (
    <Float speed={0.8} floatIntensity={0.35} rotationIntensity={0.05}>
      <group position={position} scale={scale}>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.56, 14, 14]} />
          <meshStandardMaterial color="#ffffff" roughness={0.9} />
        </mesh>
        <mesh position={[0.46, -0.08, 0]}>
          <sphereGeometry args={[0.42, 14, 14]} />
          <meshStandardMaterial color="#fff7fb" roughness={0.9} />
        </mesh>
        <mesh position={[-0.46, -0.1, 0]}>
          <sphereGeometry args={[0.4, 14, 14]} />
          <meshStandardMaterial color="#f2faff" roughness={0.9} />
        </mesh>
      </group>
    </Float>
  )
}

function Floating3DPolaroid({ position, rotation, photoSrc, tintColor }) {
  const { texture, aspect } = usePhotoTexture(photoSrc)
  const maxBox = 0.9
  const planeW = aspect >= 1 ? maxBox : maxBox * aspect
  const planeH = aspect >= 1 ? maxBox / aspect : maxBox

  return (
    <Float speed={1.45} floatIntensity={0.5} rotationIntensity={0.22}>
      <group position={position} rotation={rotation}>
        <mesh>
          <boxGeometry args={[1.08, 1.3, 0.04]} />
          <meshStandardMaterial color="#ffffff" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.1, 0.023]}>
          <planeGeometry args={[0.92, 0.92]} />
          <meshStandardMaterial color={tintColor} roughness={0.5} />
        </mesh>
        {texture && (
          <mesh position={[0, 0.1, 0.027]}>
            <planeGeometry args={[planeW, planeH]} />
            <meshBasicMaterial map={texture} />
          </mesh>
        )}
      </group>
    </Float>
  )
}

function PastelSparkleParticles({ count = 90, burst }) {
  const pointsRef = useRef()
  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const col = new Float32Array(count * 3)
    const palette = [
      new THREE.Color('#ff8eb8'),
      new THREE.Color('#ffd97d'),
      new THREE.Color('#8be0c5'),
      new THREE.Color('#8bc8ff'),
      new THREE.Color('#b99aff'),
      new THREE.Color('#ffb58f'),
    ]
    for (let i = 0; i < count; i++) {
      pos[i * 3]     = (Math.random() - 0.5) * 18
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10
      const c = palette[i % palette.length]
      col[i * 3]     = c.r
      col[i * 3 + 1] = c.g
      col[i * 3 + 2] = c.b
    }
    return { positions: pos, colors: col }
  }, [count])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y += delta * (burst ? 0.5 : 0.045)
    pointsRef.current.rotation.x += delta * 0.015
    if (burst) {
      pointsRef.current.scale.setScalar(THREE.MathUtils.lerp(pointsRef.current.scale.x, 1.9, delta * 3))
    }
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial size={0.14} vertexColors transparent opacity={0.85} sizeAttenuation />
    </points>
  )
}

function HeroCameraRig({ entering, pointerRef }) {
  const { camera } = useThree()
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime
    const targetX = Math.sin(t * 0.25) * 0.25 + pointerRef.current.x * 0.4
    const targetY = Math.cos(t * 0.2) * 0.15 + pointerRef.current.y * 0.25
    const targetZ = entering ? 2.6 : 5.4
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, delta * 3)
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, delta * 3)
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, delta * 2.6)
    camera.lookAt(0, 0.1, 0)
  })
  return null
}

export default function HeroEnvelopeCanvas({
  unsealed,
  entering,
  pointerRef,
  onToggleEnvelope,
  heroPhotos,
  isMobile,
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0.1, 5.4], fov: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={1.08} color="#fff9fd" />
      <directionalLight position={[4, 6, 4]} intensity={0.9} color="#fff1dc" />
      <pointLight position={[-4, 2, 3]} intensity={0.75} color="#ffb6d5" />
      <pointLight position={[4, -2, 3]} intensity={0.7} color="#a7d8ff" />

      <HeroCameraRig entering={entering} pointerRef={pointerRef} />

      <Suspense fallback={null}>
        <Float speed={1.5} rotationIntensity={0.2} floatIntensity={0.4}>
          <PastelEnvelope3D
            unsealed={unsealed}
            entering={entering}
            pointerRef={pointerRef}
            onToggleEnvelope={onToggleEnvelope}
          />
        </Float>

        <Floating3DPolaroid
          position={[-3.2, 0.85, -1.5]}
          rotation={[0.08, 0.35, -0.14]}
          photoSrc={heroPhotos[0]?.thumbUrl || heroPhotos[0]?.url}
          tintColor="#ffd6e8"
        />
        <Floating3DPolaroid
          position={[3.25, 0.85, -1.4]}
          rotation={[0.06, -0.35, 0.12]}
          photoSrc={heroPhotos[1]?.thumbUrl || heroPhotos[1]?.url}
          tintColor="#d8f0ff"
        />

        <PastelBalloon3D position={[-2.35, 0.4, -0.6]} color="#ff9ec4" scale={0.92} speed={1.1} />
        <PastelBalloon3D position={[2.4, 0.55, -0.7]}  color="#9cd4ff" scale={0.9}  speed={1.2} />
        <PastelBalloon3D position={[-1.4, 1.7, -1.9]}  color="#ffe28a" scale={0.78} speed={0.95} />
        <PastelBalloon3D position={[1.55, 1.75, -1.9]} color="#b7f0d4" scale={0.82} speed={1.05} />

        <FluffyCloud3D position={[-3.4, -0.95, -2.2]} scale={0.82} />
        <FluffyCloud3D position={[3.5, -0.85, -2.4]}  scale={0.78} />

        <PastelSparkleParticles count={isMobile ? 45 : 95} burst={unsealed || entering} />
      </Suspense>
    </Canvas>
  )
}
