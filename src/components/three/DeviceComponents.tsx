import { useMemo } from 'react'

// --- Reusable Small Components ---

// RJ45 Port Geometry
export const RJ45Port = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh rotation={[Math.PI/2, 0, 0]}>
      <boxGeometry args={[0.014, 0.012, 0.01]} />
      <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
    </mesh>
    {/* Contact pins (visual only) */}
    <mesh position={[0, 0, 0.0051]} rotation={[Math.PI/2, 0, 0]}>
      <planeGeometry args={[0.01, 0.006]} />
      <meshBasicMaterial color="#000" />
    </mesh>
    <mesh position={[0, -0.003, 0.0052]} rotation={[Math.PI/2, 0, 0]}>
       <planeGeometry args={[0.01, 0.002]} />
       <meshBasicMaterial color="#d4af37" />
    </mesh>
  </group>
)

// SFP Port Geometry
export const SFPPort = ({ position }: { position: [number, number, number] }) => (
    <group position={position}>
      <mesh rotation={[Math.PI/2, 0, 0]}>
        <boxGeometry args={[0.016, 0.014, 0.015]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.8} roughness={0.2} />
      </mesh>
      <mesh position={[0, 0, 0.0076]} rotation={[Math.PI/2, 0, 0]}>
        <planeGeometry args={[0.012, 0.01]} />
        <meshBasicMaterial color="#111" />
      </mesh>
    </group>
)

// Drive Bay for Servers
export const DriveBay = ({ position, active = false }: { position: [number, number, number], active?: boolean }) => (
    <group position={position}>
        {/* Caddy */}
        <mesh>
            <boxGeometry args={[0.07, 0.015, 0.005]} />
            <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.7} />
        </mesh>
        {/* Handle/Latch */}
        <mesh position={[0.02, 0, 0.003]}>
            <boxGeometry args={[0.02, 0.01, 0.002]} />
            <meshStandardMaterial color="#334155" />
        </mesh>
        {/* Activity LED */}
        <mesh position={[-0.025, 0, 0.003]}>
            <circleGeometry args={[0.0015, 8]} />
            <meshBasicMaterial color={active ? "#10b981" : "#334155"} />
        </mesh>
    </group>
)

// Cooling Fan (Visual)
export const Fan = ({ position, size = 0.04 }: { position: [number, number, number], size?: number }) => (
    <group position={position}>
        <mesh rotation={[Math.PI/2, 0, 0]}>
            <cylinderGeometry args={[size, size, 0.005, 32]} />
            <meshStandardMaterial color="#0f172a" />
        </mesh>
        {/* Blades (Simplified) */}
        <mesh rotation={[Math.PI/2, 0, 0]} position={[0, 0, 0.003]}>
             <cylinderGeometry args={[size*0.3, size*0.3, 0.006, 6]} />
             <meshStandardMaterial color="#334155" />
        </mesh>
    </group>
)

// --- Main Device Components ---

interface DeviceProps {
    width: number
    height: number
    depth: number
    statusColor: string
    hasAlarm: boolean
    alarmColor: string | null
}

export const ServerUnit = ({ width, height, depth, statusColor }: DeviceProps) => {
    // Generate grid of drives
    const drives = useMemo(() => {
        const items = []
        const rows = Math.floor(height / 0.02)
        const cols = 4 // Standard 2.5" bay width approx
        const startX = -width/2 + 0.05
        const startY = height/2 - 0.02
        
        for(let r=0; r<rows; r++) {
            for(let c=0; c<cols; c++) {
                 // Randomly active LEDs
                 const active = Math.random() > 0.7
                 items.push(
                    <DriveBay 
                        key={`${r}-${c}`} 
                        position={[startX + c * 0.08, startY - r * 0.022, depth/2 + 0.002]} 
                        active={active}
                    />
                 )
            }
        }
        return items
    }, [width, height, depth])

    return (
        <group>
            {drives}
            {/* Power Button */}
            <mesh position={[width/2 - 0.03, 0, depth/2 + 0.002]} rotation={[Math.PI/2, 0, 0]}>
                <cylinderGeometry args={[0.006, 0.006, 0.005, 16]} />
                <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
            </mesh>
            <mesh position={[width/2 - 0.03, 0, depth/2 + 0.005]} rotation={[Math.PI/2, 0, 0]}>
                 <cylinderGeometry args={[0.004, 0.004, 0.001, 16]} />
                 <meshBasicMaterial color={statusColor} />
            </mesh>
        </group>
    )
}

export const SwitchUnit = ({ width, depth }: DeviceProps) => {
    // Generate ports
    const ports = useMemo(() => {
        const items = []
        const count = 24
        const rowWidth = count * 0.016
        const startX = -rowWidth / 2
        
        // Top Row
        for(let i=0; i<count; i++) {
             items.push(<RJ45Port key={`t-${i}`} position={[startX + i * 0.016, 0.01, depth/2]} />)
        }
        // Bottom Row
        for(let i=0; i<count; i++) {
             items.push(<RJ45Port key={`b-${i}`} position={[startX + i * 0.016, -0.01, depth/2]} />)
        }
        return items
    }, [depth])

    return (
        <group>
            {ports}
            {/* Uplink Ports (SFP) */}
            <group position={[width/2 - 0.05, 0, depth/2]}>
                 <SFPPort position={[0, 0.01, 0]} />
                 <SFPPort position={[0.02, 0.01, 0]} />
                 <SFPPort position={[0, -0.01, 0]} />
                 <SFPPort position={[0.02, -0.01, 0]} />
            </group>
        </group>
    )
}

export const RouterUnit = ({ width, height, depth }: DeviceProps) => {
     return (
        <group>
            {/* Large Vents */}
            <mesh position={[-width/4, 0, depth/2 + 0.001]}>
                <planeGeometry args={[width/3, height * 0.8]} />
                <meshStandardMaterial color="#1e293b" roughness={0.9} />
            </mesh>
            {/* Modular Slots */}
            <mesh position={[width/4, 0, depth/2 + 0.002]}>
                <boxGeometry args={[width/3, height * 0.7, 0.01]} />
                <meshStandardMaterial color="#475569" metalness={0.6} />
            </mesh>
            {/* Status Screen */}
            <mesh position={[0, 0.02, depth/2 + 0.005]}>
                <planeGeometry args={[0.08, 0.03]} />
                <meshBasicMaterial color="#0ea5e9" />
            </mesh>
        </group>
     )
}

export const FirewallUnit = ({ width, depth }: DeviceProps) => {
    return (
        <group>
             {/* LCD Screen */}
             <mesh position={[0, 0, depth/2 + 0.001]}>
                 <planeGeometry args={[0.12, 0.04]} />
                 <meshBasicMaterial color="#ef4444" transparent opacity={0.8} />
             </mesh>
             {/* Branding */}
             <mesh position={[-width/3, 0, depth/2 + 0.002]}>
                 <boxGeometry args={[0.06, 0.015, 0.002]} />
                 <meshStandardMaterial color="#fff" />
             </mesh>
             {/* Ports */}
             <group position={[width/3, 0, depth/2]}>
                 <RJ45Port position={[0, 0, 0]} />
                 <RJ45Port position={[0.02, 0, 0]} />
                 <RJ45Port position={[0.04, 0, 0]} />
             </group>
        </group>
    )
}
