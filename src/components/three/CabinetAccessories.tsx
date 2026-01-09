import { useMemo } from 'react'
import { Instance, Instances } from '@react-three/drei'

export const CabinetRail = ({ height, uHeight, position }: { height: number, uHeight: number, position: [number, number, number] }) => {
    // Generate holes positions
    const holes = useMemo(() => {
        const items = []
        const uSize = 0.04445
        const startY = -height/2 + 0.15 + (uSize/2) // Align with first U center
        
        for(let u=0; u<uHeight; u++) {
            const y = startY + u * uSize
            // 3 holes per U
            items.push(y)
            items.push(y + 0.015)
            items.push(y - 0.015)
        }
        return items
    }, [height, uHeight])

    return (
        <group position={position}>
            {/* Main Rail Post */}
            <mesh castShadow receiveShadow>
                <boxGeometry args={[0.03, height, 0.03]} />
                <meshStandardMaterial color="#333" metalness={0.8} roughness={0.5} />
            </mesh>
            
            {/* Square Holes (Visualized as black squares to avoid boolean ops) */}
            {/* Using Instances for performance */}
            <Instances range={holes.length} position={[0, 0, 0.0151]}>
                <planeGeometry args={[0.006, 0.006]} />
                <meshBasicMaterial color="#000" />
                {holes.map((y, i) => (
                    <Instance key={i} position={[0, y, 0]} />
                ))}
            </Instances>
        </group>
    )
}

export const PDU = ({ height, position }: { height: number, position: [number, number, number] }) => {
    const outlets = useMemo(() => {
        const count = 24
        const items = []
        const startY = -height/2 + 0.1
        const step = (height - 0.2) / count
        for(let i=0; i<count; i++) {
            items.push(startY + i * step)
        }
        return items
    }, [height])

    return (
        <group position={position}>
            <mesh castShadow>
                <boxGeometry args={[0.05, height, 0.04]} />
                <meshStandardMaterial color="#000" metalness={0.5} roughness={0.5} />
            </mesh>
            {/* Outlets */}
            <Instances range={outlets.length} position={[0, 0, 0.021]}>
                <boxGeometry args={[0.03, 0.025, 0.005]} />
                <meshStandardMaterial color="#333" />
                {outlets.map((y, i) => (
                    <Instance key={i} position={[0, y, 0]} />
                ))}
            </Instances>
            {/* Status Light */}
            <mesh position={[0, height/2 - 0.05, 0.022]}>
                 <circleGeometry args={[0.005, 16]} />
                 <meshBasicMaterial color="#10b981" />
            </mesh>
        </group>
    )
}

export const FanUnit = ({ width, depth, position }: { width: number, depth: number, position: [number, number, number] }) => {
    return (
        <group position={position}>
            <mesh castShadow receiveShadow>
                 <boxGeometry args={[width * 0.8, 0.04, depth * 0.6]} />
                 <meshStandardMaterial color="#1e293b" metalness={0.6} roughness={0.4} />
            </mesh>
            {/* Fans */}
            {[...Array(4)].map((_, i) => (
                 <mesh key={i} rotation={[-Math.PI/2, 0, 0]} position={[-width*0.3 + i * width*0.2, 0.021, 0]}>
                     <circleGeometry args={[0.05, 32]} />
                     <meshBasicMaterial color="#000" opacity={0.5} transparent />
                     <mesh position={[0, 0, 0.001]}>
                         <ringGeometry args={[0.01, 0.045, 8]} />
                         <meshBasicMaterial color="#333" wireframe />
                     </mesh>
                 </mesh>
            ))}
        </group>
    )
}
