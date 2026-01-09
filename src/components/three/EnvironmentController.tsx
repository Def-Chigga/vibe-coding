import { Environment, Sky } from '@react-three/drei'
import { useRef } from 'react'
import * as THREE from 'three'
import { TECH_THEME } from './constants'

export const EnvironmentController = ({ variant = 'room' }: { variant?: 'room' | 'default' }) => {
  const timeOfDay = 12 // Fixed at noon
  const sunRef = useRef<THREE.DirectionalLight>(null)
  
  // Calculate sun position based on time
  const sunPosition = new THREE.Vector3()
  const phi = 2 * Math.PI * ((timeOfDay - 6) / 24) // 6am start
  const theta = Math.PI * 0.4 // Latitude/Season approximation
  
  sunPosition.setFromSphericalCoords(100, theta, phi)

  const sunIntensity = 1.5 // Fixed intensity

  return (
    <>
      {variant === 'default' ? (
        <>
          <directionalLight
            ref={sunRef}
            position={[8, 12, 6]}
            intensity={1.1}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.00015}
            color="#bfe9ff"
          >
            <orthographicCamera attach="shadow-camera" args={[-30, 30, 30, -30]} near={0.1} far={120} />
          </directionalLight>
          <ambientLight intensity={0.35} color={TECH_THEME.colors.dark} />
          <hemisphereLight intensity={0.55} color={TECH_THEME.colors.accent} groundColor={TECH_THEME.colors.dark} />
          <Environment preset="warehouse" background={false} blur={1} environmentIntensity={0.55} />
          <fog attach="fog" args={[TECH_THEME.colors.dark, 6, 70]} />
        </>
      ) : (
        <>
          <directionalLight
            ref={sunRef}
            position={[sunPosition.x, sunPosition.y, sunPosition.z]}
            intensity={sunIntensity}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0001}
            color="#fffaf0"
          >
            <orthographicCamera attach="shadow-camera" args={[-50, 50, 50, -50]} near={0.1} far={200} />
          </directionalLight>

          <ambientLight intensity={0.6} color="#ffffff" />

          <Sky 
            distance={450000} 
            sunPosition={sunPosition} 
            inclination={0} 
            azimuth={0.25} 
            turbidity={8}
            rayleigh={2}
            mieCoefficient={0.005} 
            mieDirectionalG={0.8}
          />

          <Environment 
            preset="city" 
            background={false} 
            blur={0.8} 
            environmentIntensity={0.8} 
          />
          
          <fog attach="fog" args={['#dfe9f3', 10, 150]} />
        </>
      )}
    </>
  )
}
