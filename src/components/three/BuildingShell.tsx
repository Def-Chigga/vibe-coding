import { useAppSelector } from '../../store/hooks'
import { Text } from '@react-three/drei'
import { useMemo } from 'react'

const SimpleTree = ({ position, scale = 1 }: { position: [number, number, number], scale?: number }) => {
  return (
    <group position={position} scale={scale}>
      {/* Trunk */}
      <mesh position={[0, 1, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.2, 0.3, 2, 8]} />
        <meshStandardMaterial color="#4a3b2a" roughness={0.9} />
      </mesh>
      {/* Leaves */}
      <mesh position={[0, 2.5, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#2d5a27" roughness={0.8} />
      </mesh>
      <mesh position={[0, 3.5, 0]} scale={0.8} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.5, 0]} />
        <meshStandardMaterial color="#3d7a37" roughness={0.8} />
      </mesh>
    </group>
  )
}

export const BuildingShell = () => {
  const currentRoom = useAppSelector(state => state.app.currentRoom)

  const { width, length } = useMemo(() => {
    if (!currentRoom) return { width: 20, length: 20 }
    return { width: currentRoom.width, length: currentRoom.length }
  }, [currentRoom])

  const wallHeight = 7
  const thickness = 0.5
  const padding = 0.5 // Space between inner and outer wall

  // Generate random tree positions
  const trees = useMemo(() => {
    const items = []
    const count = 10
    const radius = Math.max(width, length) + 10
    for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2
        const r = radius + (Math.random() - 0.5) * 5
        const x = Math.cos(angle) * r
        const z = Math.sin(angle) * r
        items.push(<SimpleTree key={i} position={[x, 0, z]} scale={1 + Math.random() * 0.5} />)
    }
    return items
  }, [width, length])

  if (!currentRoom) return null

  return (
    <group>
      {/* External Ground / Terrain */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[100, 100]} />
        <meshStandardMaterial color="#3a4042" roughness={0.8} metalness={0.1} />
      </mesh>

      {/* Roads/Pavement (Visual decoration) */}
      <group position={[0, -0.04, width/2 + 6]}>
         {/* Road Surface */}
         <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
             <planeGeometry args={[length + 40, 6]} />
             <meshStandardMaterial color="#222" roughness={0.9} />
         </mesh>
         {/* Road Lines */}
         {Array.from({ length: Math.ceil((length + 40) / 4) }).map((_, i) => (
             <mesh key={i} rotation={[-Math.PI / 2, 0, 0]} position={[-((length + 40)/2) + i * 4, 0.01, 0]}>
                 <planeGeometry args={[2, 0.15]} />
                 <meshBasicMaterial color="#ffffff" opacity={0.8} transparent />
             </mesh>
         ))}
      </group>
      
      {/* Building Exterior Walls */}
      <group position={[0, wallHeight/2, 0]}>
         {/* Roof */}
         <mesh position={[0, wallHeight/2 + 0.2, 0]} castShadow receiveShadow>
            <boxGeometry args={[length + padding*2 + thickness*2, 0.4, width + padding*2 + thickness*2]} />
            <meshStandardMaterial color="#88929e" roughness={0.5} metalness={0.3} />
         </mesh>

         {/* Front Facade (Glass style) */}
         <mesh position={[0, 0, width/2 + padding]} castShadow receiveShadow>
            <boxGeometry args={[length + padding*2, wallHeight, thickness]} />
            <meshPhysicalMaterial 
                color="#aaccff" 
                metalness={0.9}
                roughness={0.05}
                transmission={0.2} // Slight transparency
                transparent
                opacity={0.8}
            />
         </mesh>

         {/* Back Wall */}
         <mesh position={[0, 0, -(width/2 + padding)]} castShadow receiveShadow>
            <boxGeometry args={[length + padding*2, wallHeight, thickness]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.1} />
         </mesh>

         {/* Left Wall */}
         <mesh position={[-(length/2 + padding), 0, 0]} rotation={[0, Math.PI/2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width + padding*2 + thickness*2, wallHeight, thickness]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.1} />
         </mesh>

         {/* Right Wall */}
         <mesh position={[length/2 + padding, 0, 0]} rotation={[0, Math.PI/2, 0]} castShadow receiveShadow>
            <boxGeometry args={[width + padding*2 + thickness*2, wallHeight, thickness]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.3} metalness={0.1} />
         </mesh>
         
         {/* Signage */}
         <group position={[length/2 - 2, wallHeight/2 - 0.5, width/2 + padding + thickness/2 + 0.01]}>
             <mesh>
                 <boxGeometry args={[2.5, 0.8, 0.1]} />
                 <meshStandardMaterial color="#0f172a" roughness={0.2} metalness={0.8} />
             </mesh>
             <Text
                 position={[0, 0, 0.06]}
                 fontSize={0.3}
                 color="#ffffff"
                 anchorX="center"
                 anchorY="middle"
             >
                 {currentRoom?.name || 'DATA CENTER'}
             </Text>
             {/* Status Light */}
             <mesh position={[-1, 0, 0.06]}>
                 <circleGeometry args={[0.1, 32]} />
                 <meshBasicMaterial color="#ef4444" />
             </mesh>
         </group>
      </group>

      {/* Trees */}
      {trees}
    </group>
  )
}
