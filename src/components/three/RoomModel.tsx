import { useAppSelector } from '../../store/hooks'
import { Text, MeshReflectorMaterial } from '@react-three/drei'
import { CabinetModel } from './CabinetModel'
import { api } from '../../services/api'
import { useEffect, useState } from 'react'
import { Database } from '../../types/database.types'
import { TECH_THEME } from './constants'

type Cabinet = Database['public']['Tables']['cabinets']['Row']
type Device = Database['public']['Tables']['devices']['Row']
type CabinetWithDevices = Cabinet & { devices: Device[] }

export const RoomModel = () => {
  const currentRoom = useAppSelector(state => state.app.currentRoom)
  const sceneRefreshTrigger = useAppSelector(state => state.app.sceneRefreshTrigger)
  const [cabinets, setCabinets] = useState<CabinetWithDevices[]>([])

  useEffect(() => {
    if (currentRoom?.id) {
      // Stagger update to avoid conflict with Tree refresh
      // Optimized: Use requestIdleCallback or small delay to prevent blocking main thread
      const timer = setTimeout(() => {
        // Start loading
        const start = performance.now()
        api.getCabinetsWithDevices(currentRoom.id).then(data => {
            // Check if component is still mounted
            setCabinets(data)
            const end = performance.now()
            console.log(`[RoomModel] Loaded ${data.length} cabinets in ${(end - start).toFixed(2)}ms`)
        })
      }, 50)
      return () => clearTimeout(timer)
    } else {
      setCabinets([])
    }
  }, [currentRoom?.id, sceneRefreshTrigger])

  if (!currentRoom) return null

  const { length, width, name } = currentRoom
  const wallHeight = 6

  const IndoorLights = () => {
      // Create a grid of ceiling lights for consistent interior brightness
      const cols = Math.ceil(width / 4)
      const rows = Math.ceil(length / 4)
      const lights = []

      for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
              const x = -length/2 + (length/rows) * (r + 0.5)
              const z = -width/2 + (width/cols) * (c + 0.5)
              lights.push(
                  <pointLight 
                      key={`${r}-${c}`}
                      position={[x, 5.8, z]} 
                      intensity={1.5} 
                      distance={10}
                      decay={1.5}
                  />
              )
          }
      }
      return <group>{lights}</group>
  }

  const SafetyLines = () => {
      const inset = 1.0
      const lineWidth = 0.1
      const l = length - inset * 2
      const w = width - inset * 2
      
      if (l <= 0 || w <= 0) return null

      return (
          <group position={[0, 0.015, 0]}>
              {/* Length-wise lines */}
              <mesh position={[0, 0, -w/2]} rotation={[-Math.PI/2, 0, 0]}>
                  <planeGeometry args={[l + lineWidth, lineWidth]} />
                  <meshBasicMaterial color={TECH_THEME.colors.safety} opacity={0.8} transparent />
              </mesh>
              <mesh position={[0, 0, w/2]} rotation={[-Math.PI/2, 0, 0]}>
                  <planeGeometry args={[l + lineWidth, lineWidth]} />
                  <meshBasicMaterial color={TECH_THEME.colors.safety} opacity={0.8} transparent />
              </mesh>
              {/* Width-wise lines */}
              <mesh position={[-l/2, 0, 0]} rotation={[-Math.PI/2, 0, Math.PI/2]}>
                  <planeGeometry args={[w - lineWidth, lineWidth]} />
                  <meshBasicMaterial color={TECH_THEME.colors.safety} opacity={0.8} transparent />
              </mesh>
              <mesh position={[l/2, 0, 0]} rotation={[-Math.PI/2, 0, Math.PI/2]}>
                  <planeGeometry args={[w - lineWidth, lineWidth]} />
                  <meshBasicMaterial color={TECH_THEME.colors.safety} opacity={0.8} transparent />
              </mesh>
          </group>
      )
  }

  return (
    <group>
      {/* Floor with Industrial PBR Material */}
      <IndoorLights />
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[length, width]} />
        <MeshReflectorMaterial
          blur={[400, 100]}
          resolution={1024}
          mixBlur={1}
          mixStrength={50}
          roughness={TECH_THEME.materials.matte.roughness}
          depthScale={1}
          minDepthThreshold={0.4}
          maxDepthThreshold={1.4}
          color={TECH_THEME.colors.primary}
          metalness={TECH_THEME.materials.matte.metalness}
          mirror={0.3}
        />
      </mesh>

      {/* Safety Walkway Lines */}
      <SafetyLines />

      {/* Grid Helper - Subtle guides */}
      <gridHelper args={[Math.max(length, width), Math.max(length, width)]} position={[0, 0.01, 0]}>
        <meshBasicMaterial color={TECH_THEME.colors.secondary} transparent opacity={0.1} />
      </gridHelper>

      {/* Walls with PBR Industrial Panels */}
      {/* Back Wall */}
      <mesh position={[0, wallHeight / 2, -width / 2]} receiveShadow castShadow>
        <boxGeometry args={[length, wallHeight, 0.2]} />
        <meshStandardMaterial 
            color={TECH_THEME.colors.primary}
            roughness={TECH_THEME.materials.metal.roughness} 
            metalness={TECH_THEME.materials.metal.metalness}
            envMapIntensity={0.8}
        />
      </mesh>
      
      {/* Left Wall */}
      <mesh position={[-length / 2, wallHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, wallHeight, 0.2]} />
        <meshStandardMaterial 
            color={TECH_THEME.colors.primary} 
            roughness={TECH_THEME.materials.metal.roughness} 
            metalness={TECH_THEME.materials.metal.metalness}
            envMapIntensity={0.8}
        />
      </mesh>

      {/* Right Wall */}
      <mesh position={[length / 2, wallHeight / 2, 0]} rotation={[0, Math.PI / 2, 0]} receiveShadow castShadow>
        <boxGeometry args={[width, wallHeight, 0.2]} />
        <meshStandardMaterial 
            color={TECH_THEME.colors.primary} 
            roughness={TECH_THEME.materials.metal.roughness} 
            metalness={TECH_THEME.materials.metal.metalness}
            envMapIntensity={0.8}
        />
      </mesh>

      {/* Room Label */}
      <Text
        position={[0, wallHeight + 0.5, 0]}
        fontSize={0.8}
        color={TECH_THEME.colors.highlight}
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor={TECH_THEME.colors.dark}
      >
        {name}
      </Text>

      {/* Cabinets */}
      {cabinets.map(cabinet => (
        <CabinetModel key={cabinet.id} data={cabinet} devices={cabinet.devices} roomWidth={width} roomLength={length} />
      ))}
    </group>
  )
}
