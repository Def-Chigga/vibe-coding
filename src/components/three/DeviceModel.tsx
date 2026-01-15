import { useMemo, useState, useRef, useEffect, memo } from 'react'
import { ThreeEvent, useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { Database } from '../../types/database.types'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setSelectedAsset, setContextMenu } from '../../store/slices/appSlice'
import { Html, Detailed, useCursor } from '@react-three/drei'
import * as THREE from 'three'
import { TECH_THEME } from './constants'
import { ServerUnit, SwitchUnit, RouterUnit, FirewallUnit } from './DeviceComponents'

type Device = Database['public']['Tables']['devices']['Row']

interface DeviceModelProps {
  data: Device
  width: number
  height: number
  depth: number 
  y: number
  cabinetOpen?: boolean
}

const Screw = ({ position }: { position: [number, number, number] }) => (
    <mesh position={position} rotation={[Math.PI/2, 0, 0]} castShadow>
        <cylinderGeometry args={[0.003, 0.003, 0.002, 6]} />
        <meshStandardMaterial color={TECH_THEME.colors.highlight} metalness={0.9} roughness={0.2} />
    </mesh>
)

const Port = ({ position }: { position: [number, number, number] }) => (
  <group position={position}>
    <mesh rotation={[Math.PI/2, 0, 0]}>
      <boxGeometry args={[0.015, 0.012, 0.005]} />
      <meshStandardMaterial color="#1e293b" metalness={0.5} roughness={0.8} />
    </mesh>
    <mesh rotation={[Math.PI/2, 0, 0]} position={[0, 0, 0.002]}>
      <planeGeometry args={[0.01, 0.008]} />
      <meshBasicMaterial color="#000" />
    </mesh>
  </group>
)

// Alarm Effect Component - only mounted when alarm is active
const AlarmEffect = ({ 
    chassisRef, 
    lightRef, 
    glowRef, 
    activeAlarm 
}: { 
    chassisRef: React.RefObject<THREE.Mesh>, 
    lightRef: React.RefObject<THREE.PointLight>, 
    glowRef: React.RefObject<THREE.Mesh>, 
    activeAlarm: any 
}) => {
    useFrame((state) => {
          const t = state.clock.getElapsedTime()
          const isCritical = activeAlarm?.level === 'critical'
          const speed = isCritical ? 20 : 10
          
          // More intense flashing
          const flash = (Math.sin(t * speed) + 1) / 2
          const intensity = 0.5 + flash * 1.5 
          
          if (chassisRef.current) {
            const material = chassisRef.current.material as THREE.MeshStandardMaterial
            material.emissiveIntensity = intensity
          }
          if (lightRef.current) {
              lightRef.current.intensity = 1 + flash * 3
              lightRef.current.distance = 0.5 + flash * 1.0
          }
          if (glowRef.current) {
              const material = glowRef.current.material as THREE.MeshBasicMaterial
              material.opacity = 0.1 + flash * 0.3
          }
    })
    return null
}

export const DeviceModel = memo(({ data, width, height, depth: cabinetDepth, y, cabinetOpen = true }: DeviceModelProps) => {
  const dispatch = useAppDispatch()
  const isSelected = useAppSelector(state => 
    state.app.selectedAsset?.type === 'device' && state.app.selectedAsset.data.id === data.id
  )
  const [hovered, setHover] = useState(false)
  const groupRef = useRef<THREE.Group>(null)

  useEffect(() => {
    if (isSelected && groupRef.current) {
        gsap.to(groupRef.current.scale, {
            x: 1.05,
            y: 1.05,
            z: 1.05,
            duration: 0.1,
            yoyo: true,
            repeat: 1,
            ease: "power2.inOut"
        })
    }
  }, [isSelected])
  
  // Device physical dimensions
  const deviceDepth = 0.7 // 70cm deep (standard server)
  const chassisWidth = width - 0.035 // Approx 447mm chassis width
  
  // Z position: Front of ears should be at Front Rails
  // Front Rails are at cabinetDepth/2 - 0.1 (as per CabinetModel)
  // Device Group Center Z should be such that Front Face (Z + deviceDepth/2) aligns with rails
  // So Group Z = (cabinetDepth/2 - 0.1) - (deviceDepth/2)
  const z = (cabinetDepth / 2 - 0.1) - (deviceDepth / 2)

  useCursor(hovered && cabinetOpen)

  // Status Color
  const statusColor = useMemo(() => {
    switch (data.status) {
      case 'warning': return TECH_THEME.colors.warning
      case 'error': return TECH_THEME.colors.error
      default: return TECH_THEME.colors.success
    }
  }, [data.status])

  const handleContextMenu = (e: ThreeEvent<MouseEvent>) => {
    if (!cabinetOpen) return
    console.log('[DeviceModel] Context Menu Triggered', data.name)
    e.stopPropagation()
    e.nativeEvent?.preventDefault?.()
    dispatch(setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'device',
        data
    }))
  }

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
      if (!cabinetOpen) return
      e.stopPropagation()
      dispatch(setSelectedAsset({ type: 'device', data }))
  }

  const activeAlarm = useAppSelector(state => 
    state.app.activeAlarms.find(a => a.device_id === data.id && a.status === 'active')
  )
  const hasAlarm = !!activeAlarm
  const [ackVisible, setAckVisible] = useState(false)
  const prevHasAlarmRef = useRef<boolean>(hasAlarm)
  
  useEffect(() => {
    if (prevHasAlarmRef.current !== hasAlarm) {
      if (prevHasAlarmRef.current && !hasAlarm) {
        setAckVisible(true)
        const timer = setTimeout(() => setAckVisible(false), 1200)
        return () => clearTimeout(timer)
      }
      prevHasAlarmRef.current = hasAlarm
    }
  }, [hasAlarm])
  
  // Calculate alarm color
  const alarmColor = useMemo(() => {
    if (!activeAlarm) return null
    switch(activeAlarm.level) {
        case 'critical': return TECH_THEME.colors.critical
        case 'major': return TECH_THEME.colors.warning
        case 'minor': return TECH_THEME.colors.warning
        case 'info': return TECH_THEME.colors.accent
        default: return TECH_THEME.colors.critical
    }
  }, [activeAlarm])

// Render logic based on type
  const renderDetails = () => {
      const type = (data.type || 'server').toLowerCase()
      
      const props = {
          width: chassisWidth,
          height: height,
          depth: deviceDepth,
          statusColor: statusColor,
          hasAlarm: hasAlarm,
          alarmColor: alarmColor
      }
      
      if (type.includes('switch')) return <SwitchUnit {...props} />
      if (type.includes('router')) return <RouterUnit {...props} />
      if (type.includes('firewall')) return <FirewallUnit {...props} />
      
      return <ServerUnit {...props} />
  }

  // High Detail Component
  const HighDetail = () => {
      const chassisRef = useRef<THREE.Mesh>(null)
      const lightRef = useRef<THREE.PointLight>(null)
      const glowRef = useRef<THREE.Mesh>(null)
      
      return (
      <group>
        {hasAlarm && <AlarmEffect chassisRef={chassisRef} lightRef={lightRef} glowRef={glowRef} activeAlarm={activeAlarm} />}

        {/* Glow Shell for Volumetric Effect */}
        <mesh ref={glowRef} visible={hasAlarm} position={[0, 0, 0]}>
            <boxGeometry args={[chassisWidth + 0.05, height + 0.05, deviceDepth + 0.05]} />
            <meshBasicMaterial 
                color={hasAlarm ? alarmColor! : '#000'} 
                transparent 
                opacity={0} 
                blending={THREE.AdditiveBlending}
                depthWrite={false}
                side={THREE.DoubleSide}
            />
        </mesh>

        {/* Chassis */}
        <mesh ref={chassisRef} castShadow receiveShadow>
            <boxGeometry args={[chassisWidth, height, deviceDepth]} />
            <meshStandardMaterial 
                color={hasAlarm ? alarmColor! : (isSelected ? TECH_THEME.colors.accent : (statusColor === TECH_THEME.colors.error ? '#7f1d1d' : TECH_THEME.colors.primary))} 
                emissive={hasAlarm ? alarmColor! : (isSelected ? '#1e40af' : '#000000')}
                emissiveIntensity={hasAlarm ? 2 : (isSelected ? 0.4 : 0)}
                roughness={TECH_THEME.materials.metal.roughness}
                metalness={TECH_THEME.materials.metal.metalness}
            />
        </mesh>

        {/* Rack Ears (Mounting Brackets) - Positioned at edges of 19" width */}
        <group position={[-width/2 + 0.008, 0, deviceDepth/2 - 0.002]}>
            <mesh>
                <boxGeometry args={[0.016, height, 0.004]} />
                <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
            </mesh>
            {/* Screws */}
            <Screw position={[0, height/3, 0.003]} />
            <Screw position={[0, -height/3, 0.003]} />
        </group>
        <group position={[width/2 - 0.008, 0, deviceDepth/2 - 0.002]}>
            <mesh>
                <boxGeometry args={[0.016, height, 0.004]} />
                <meshStandardMaterial color="#64748b" metalness={0.8} roughness={0.3} />
            </mesh>
            {/* Screws */}
            <Screw position={[0, height/3, 0.003]} />
            <Screw position={[0, -height/3, 0.003]} />
        </group>

        {/* Back Panel Details (Plug-in structures) */}
        <group position={[0, 0, -deviceDepth/2 - 0.001]}>
           {/* Power Socket */}
           <Port position={[chassisWidth/3, 0, 0]} />
           {/* Network Ports */}
           <Port position={[-chassisWidth/3, 0, 0]} />
           <Port position={[-chassisWidth/3 + 0.02, 0, 0]} />
        </group>
        
        {/* Front Panel Details */}
        {renderDetails()}

        {/* Status LED Glow Effect */}
        <pointLight 
            ref={lightRef}
            castShadow
            position={[0, 0, deviceDepth/2 + 0.1]} 
            distance={hasAlarm ? 1.0 : 0.3} 
            intensity={hasAlarm ? 2 : 0.8} 
            color={hasAlarm ? alarmColor! : statusColor} 
            shadow-mapSize={[512, 512]}
        />
        
        {/* Selection Highlight Outline */}
        {(hovered || isSelected) && (
             <lineSegments>
                <edgesGeometry args={[new THREE.BoxGeometry(width, height, deviceDepth)]} />
                <lineBasicMaterial color={TECH_THEME.colors.accent} linewidth={2} />
             </lineSegments>
        )}

        {ackVisible && (
          <Html position={[0, height/2 + 0.15, deviceDepth/2]} center zIndexRange={[150, 0]}>
            <div className="bg-green-600/80 text-white px-2 py-1 rounded text-xs border border-green-400 whitespace-nowrap shadow-xl animate-fade-in">
              已处理
            </div>
          </Html>
        )}
      </group>
  )
  }

  // Medium Detail Component
  const MediumDetail = () => (
      <group>
        {/* Chassis */}
        <mesh castShadow receiveShadow>
            <boxGeometry args={[chassisWidth, height, deviceDepth]} />
            <meshStandardMaterial 
                color={hasAlarm ? alarmColor! : (isSelected ? TECH_THEME.colors.accent : (statusColor === TECH_THEME.colors.error ? '#7f1d1d' : TECH_THEME.colors.primary))} 
                emissive={hasAlarm ? alarmColor! : (isSelected ? '#1e40af' : '#000000')}
                emissiveIntensity={hasAlarm ? 1 : (isSelected ? 0.4 : 0)}
                roughness={TECH_THEME.materials.metal.roughness}
                metalness={TECH_THEME.materials.metal.metalness}
            />
        </mesh>
        {/* Simplified LED */}
        <mesh position={[-chassisWidth/2 + 0.03, 0, deviceDepth / 2 + 0.002]}>
             <circleGeometry args={[0.005, 8]} />
             <meshBasicMaterial color={hasAlarm ? alarmColor! : statusColor} />
        </mesh>
      </group>
  )

  // Low Detail Component - Optimization for LOD
  const LowDetail = () => (
      <mesh position={[0, 0, 0]}>
          <boxGeometry args={[chassisWidth, height, deviceDepth]} />
          <meshBasicMaterial color={hasAlarm ? alarmColor! : TECH_THEME.colors.primary} />
      </mesh>
  )

  return (
    <group 
      ref={groupRef}
      position={[0, y, z]} 
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onPointerOver={() => cabinetOpen && setHover(true)}
      onPointerOut={() => setHover(false)}
      visible={cabinetOpen}
      userData={{ type: 'device', data }}
    >
      <Detailed distances={[0, 10, 30]}>
          <HighDetail />
          <MediumDetail />
          <LowDetail />
      </Detailed>
      {hovered && cabinetOpen && (
        <Html position={[0, height / 2 + 0.12, deviceDepth / 2]} center zIndexRange={[120, 0]}>
          <div className="bg-slate-900/90 text-white px-2 py-1 rounded text-xs whitespace-nowrap pointer-events-none border border-slate-700 backdrop-blur-sm shadow-lg animate-fade-in">
            <span className="text-blue-400 font-bold">{data.code}</span> {data.name}{' '}
            <span className="text-gray-400">({data.u_start}U-{data.u_end}U)</span>
          </div>
        </Html>
      )}
    </group>
  )
})
