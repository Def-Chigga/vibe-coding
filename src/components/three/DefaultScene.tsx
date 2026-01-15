import { Float, Grid } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'
import * as THREE from 'three'
import { TECH_THEME } from './constants'

export const DefaultScene = () => {
  const outerRef = useRef<THREE.Group>(null)
  const innerRef = useRef<THREE.Group>(null)
  
  useFrame((state) => {
    const t = state.clock.getElapsedTime()
    if (outerRef.current) {
        outerRef.current.rotation.y = t * 0.05
        outerRef.current.rotation.z = Math.sin(t * 0.1) * 0.1
    }
    if (innerRef.current) {
        innerRef.current.rotation.x = t * 0.2
        innerRef.current.rotation.y = t * 0.3
    }
  })

  return (
    <group>
      {/* Dynamic Grid Floor */}
      <Grid
        position={[0, -2, 0]}
        args={[28, 28]}
        cellColor={TECH_THEME.colors.primary}
        sectionColor={TECH_THEME.colors.accent}
        sectionThickness={0.75}
        cellThickness={0.25}
        fadeDistance={22}
        fadeStrength={1.2}
        infiniteGrid
      />

      {/* Floating Tech Artifact */}
      <Float speed={2} rotationIntensity={0.2} floatIntensity={0.5} floatingRange={[0, 0.5]}>
        <group position={[0, 0, 0]}>
             {/* Inner Core */}
             <group ref={innerRef}>
                 <mesh>
                    <octahedronGeometry args={[1, 0]} />
                    <meshStandardMaterial 
                        color={TECH_THEME.colors.accent} 
                        wireframe 
                        emissive={TECH_THEME.colors.accent}
                        emissiveIntensity={0.8}
                        toneMapped={false}
                    />
                 </mesh>
             </group>
             
             {/* Outer Shell */}
             <group ref={outerRef}>
                 <mesh scale={1.8}>
                    <icosahedronGeometry args={[1, 0]} />
                    <meshStandardMaterial 
                        color={TECH_THEME.colors.accent} 
                        wireframe 
                        transparent
                        opacity={0.12}
                        emissive={TECH_THEME.colors.accent}
                        emissiveIntensity={0.15}
                        side={THREE.DoubleSide}
                        toneMapped={false}
                    />
                 </mesh>
                 {/* Rotating Rings */}
                 <mesh rotation={[Math.PI / 2, 0, 0]} scale={2.2}>
                    <torusGeometry args={[1, 0.02, 16, 100]} />
                    <meshStandardMaterial
                      color={TECH_THEME.colors.accent}
                      transparent
                      opacity={0.25}
                      emissive={TECH_THEME.colors.accent}
                      emissiveIntensity={0.25}
                      toneMapped={false}
                    />
                 </mesh>
                 <mesh rotation={[0, Math.PI / 2, 0]} scale={1.9}>
                    <torusGeometry args={[1, 0.016, 16, 90]} />
                    <meshStandardMaterial
                      color={TECH_THEME.colors.primary}
                      transparent
                      opacity={0.18}
                      emissive={TECH_THEME.colors.accent}
                      emissiveIntensity={0.12}
                      toneMapped={false}
                    />
                 </mesh>
             </group>
        </group>
      </Float>
    </group>
  )
}
