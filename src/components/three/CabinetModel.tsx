import { memo, useRef, useState, useEffect, useMemo } from 'react'
import { Database } from '../../types/database.types'
import { ThreeEvent } from '@react-three/fiber'
import { Html, useCursor, Text, Detailed } from '@react-three/drei'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setSelectedAsset, setContextMenu } from '../../store/slices/appSlice'
import * as THREE from 'three'
import gsap from 'gsap'
import { DeviceModel } from './DeviceModel'
import { TECH_THEME } from './constants'
import { CabinetRail, PDU, FanUnit } from './CabinetAccessories'

type Cabinet = Database['public']['Tables']['cabinets']['Row']
type Device = Database['public']['Tables']['devices']['Row']

interface CabinetModelProps {
  data: Cabinet
  devices?: Device[]
  roomWidth: number
  roomLength: number
}

const Bolt = ({ position, rotation = [0, 0, 0] }: { position: [number, number, number], rotation?: [number, number, number] }) => (
    <mesh position={position} rotation={rotation} castShadow>
        <cylinderGeometry args={[0.006, 0.006, 0.005, 6]} />
        <meshStandardMaterial color={TECH_THEME.colors.highlight} metalness={0.9} roughness={0.2} />
    </mesh>
)

interface HighDetailCabinetProps {
    width: number
    height: number
    depth: number
    uHeight: number
    isSelected: boolean
    frontDoorOpen: boolean
    backDoorOpen: boolean
    onToggleFrontDoor: (e: ThreeEvent<MouseEvent>) => void
    onToggleBackDoor: (e: ThreeEvent<MouseEvent>) => void
    devices: Device[]
    theme: typeof TECH_THEME
}

const HighDetailCabinet = ({ width, height, depth, uHeight, isSelected, frontDoorOpen, backDoorOpen, onToggleFrontDoor, onToggleBackDoor, devices, theme }: HighDetailCabinetProps) => {
    const doorGroupRef = useRef<THREE.Group>(null)
    const backDoorGroupRef = useRef<THREE.Group>(null)

    const memoizedDevices = useMemo(() => devices, [JSON.stringify(devices)])
    useEffect(() => {
        if (doorGroupRef.current) {
            gsap.to(doorGroupRef.current.rotation, {
                y: frontDoorOpen ? Math.PI / 2 : 0,
                duration: 0.5,
                ease: 'power2.inOut'
            })
        }
        if (backDoorGroupRef.current) {
             gsap.to(backDoorGroupRef.current.rotation, {
                 y: backDoorOpen ? (Math.PI * 3) / 2 : Math.PI,
                 duration: 0.5,
                 ease: 'power2.inOut'
             })
        }
    }, [frontDoorOpen, backDoorOpen])

    return (
      <group>
        {/* Cabinet Frame Structure - PBR High Metalness */}
        <group>
            {/* Top Panel & Fans */}
            <mesh position={[0, height/2 - 0.01, 0]} castShadow receiveShadow>
                <boxGeometry args={[width, 0.02, depth]} />
                <meshStandardMaterial 
                    color={isSelected ? theme.colors.accent : theme.colors.secondary} 
                    metalness={theme.materials.metal.metalness}
                    roughness={theme.materials.metal.roughness}
                />
            </mesh>
            <FanUnit width={width} depth={depth} position={[0, height/2 - 0.04, 0]} />

            {/* Bottom Panel */}
            <mesh position={[0, -height/2 + 0.01, 0]} castShadow receiveShadow>
                <boxGeometry args={[width, 0.02, depth]} />
                <meshStandardMaterial 
                    color={isSelected ? theme.colors.accent : theme.colors.secondary} 
                    metalness={theme.materials.metal.metalness}
                    roughness={theme.materials.metal.roughness}
                />
            </mesh>

            {/* Vertical Posts (Frame) */}
            {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([dx, dz], i) => (
                <group key={i}>
                    <mesh position={[dx * (width/2 - 0.015), 0, dz * (depth/2 - 0.015)]} castShadow receiveShadow>
                        <boxGeometry args={[0.03, height, 0.03]} />
                        <meshStandardMaterial 
                            color={theme.colors.secondary} 
                            metalness={theme.materials.metal.metalness}
                            roughness={theme.materials.metal.roughness}
                        />
                    </mesh>
                    {/* Bolts */}
                    <Bolt position={[dx * (width/2 - 0.015), height/2 - 0.05, dz * (depth/2 - 0.015) + 0.016]} rotation={[Math.PI/2, 0, 0]} />
                    <Bolt position={[dx * (width/2 - 0.015) + 0.016, -height/2 + 0.05, dz * (depth/2 - 0.015)]} rotation={[0, 0, Math.PI/2]} />
                </group>
            ))}
        </group>

        {/* Internal Rack Rails with Holes */}
        {[[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([dx, dz], i) => (
            <CabinetRail 
                key={`rail-${i}`}
                height={height * 0.95}
                uHeight={uHeight}
                position={[dx * 0.235, 0, dz * (depth/2 - 0.1)]}
            />
        ))}

        {/* PDUs */}
        <PDU height={height * 0.8} position={[-width/2 + 0.06, 0, -depth/2 + 0.1]} />
        <PDU height={height * 0.8} position={[width/2 - 0.06, 0, -depth/2 + 0.1]} />

        {/* U-Markings (On Front Left Rail) */}
        <group position={[-0.235 - 0.02, -height/2 + 0.15, depth/2 - 0.1 + 0.016]}>
            {Array.from({ length: Math.floor(uHeight / 5) }).map((_, i) => {
                const u = (i + 1) * 5
                return (
                    <group key={u} position={[0, (u-1) * 0.04445, 0]}>
                        <Text
                            fontSize={0.02}
                            color="#fff"
                            rotation={[0, 0, 0]}
                            anchorX="center"
                            anchorY="middle"
                        >
                            {u}
                        </Text>
                    </group>
                )
            })}
        </group>

        {/* Side Panels */}
        {/* Left Panel */}
        <mesh position={[-width/2, 0, 0]}>
            <boxGeometry args={[0.005, height, depth]} />
            <meshPhysicalMaterial 
                color={theme.colors.dark} 
                metalness={0.6} 
                roughness={0.2} 
                transparent 
                opacity={0.9} 
                side={THREE.DoubleSide}
            />
        </mesh>
        {/* Right Panel */}
        <mesh position={[width/2, 0, 0]}>
            <boxGeometry args={[0.005, height, depth]} />
            <meshPhysicalMaterial 
                color={theme.colors.dark} 
                metalness={0.6} 
                roughness={0.2} 
                transparent 
                opacity={0.9} 
                side={THREE.DoubleSide}
            />
        </mesh>

        {/* Front Door Group */}
        <group position={[width/2, 0, depth/2]} ref={doorGroupRef} onClick={onToggleFrontDoor}>
            {/* Door Mesh (Glass/Mesh) */}
            <mesh position={[-width/2, 0, 0.02]}>
                <boxGeometry args={[width * 0.95, height * 0.98, 0.01]} />
                <meshPhysicalMaterial 
                color="#000"
                transmission={0.1}
                opacity={0.3} 
                transparent 
                roughness={0.2}
                metalness={0.8}
                side={THREE.DoubleSide}
                />
            </mesh>
            {/* Door Frame */}
            <mesh position={[-width/2, 0, 0.02]}>
                <boxGeometry args={[width * 0.95 + 0.02, height * 0.98 + 0.02, 0.01]} />
                <meshStandardMaterial color={theme.colors.secondary} wireframe />
            </mesh>
            {/* Door Handle */}
            <mesh position={[-width + 0.05, 0, 0.04]}>
                <boxGeometry args={[0.02, 0.2, 0.02]} />
                <meshStandardMaterial color={theme.colors.highlight} metalness={1} roughness={0.2} />
            </mesh>
        </group>

        {/* Back Door Group */}
        <group position={[-width/2, 0, -depth/2]} rotation={[0, Math.PI, 0]} ref={backDoorGroupRef} onClick={onToggleBackDoor}>
             {/* Door Mesh */}
            <mesh position={[-width/2, 0, 0.02]}>
                <boxGeometry args={[width * 0.95, height * 0.98, 0.01]} />
                <meshPhysicalMaterial 
                    color="#000"
                    transmission={0}
                    opacity={0.8}
                    transparent={false}
                    roughness={0.5}
                    metalness={0.7}
                />
            </mesh>
             {/* Handle */}
             <mesh position={[-width + 0.05, 0, 0.04]}>
                <boxGeometry args={[0.02, 0.2, 0.02]} />
                <meshStandardMaterial color={theme.colors.highlight} metalness={1} roughness={0.2} />
            </mesh>
        </group>
        
        {/* Devices Visualization */}
        {memoizedDevices.map(device => {
            const unitHeight = 0.04445
            const deviceHeight = (device.u_end - device.u_start + 1) * unitHeight
            const rackBottomY = -height / 2 + 0.15 
            const deviceY = rackBottomY + ((device.u_start - 1) * unitHeight) + (deviceHeight / 2)

            return (
            <DeviceModel 
                key={device.id} 
                data={device}
                width={0.45}
                height={deviceHeight * 0.95}
                depth={depth * 0.8}
                y={deviceY}
                cabinetOpen={frontDoorOpen || backDoorOpen}
            />
            )
        })}
      </group>
    )
}

interface LowDetailCabinetProps {
    width: number
    height: number
    depth: number
    isSelected: boolean
    theme: typeof TECH_THEME
}

const LowDetailCabinet = ({ width, height, depth, isSelected, theme }: LowDetailCabinetProps) => (
    <group>
        <mesh castShadow receiveShadow>
            <boxGeometry args={[width, height, depth]} />
            <meshStandardMaterial 
                color={isSelected ? theme.colors.accent : theme.colors.secondary} 
                roughness={0.4}
                metalness={0.6}
            />
        </mesh>
        <mesh position={[0, 0, depth/2 + 0.001]}>
            <planeGeometry args={[width * 0.8, height * 0.9]} />
            <meshStandardMaterial color="#111" roughness={0.8} />
        </mesh>
    </group>
)

export const CabinetModel = memo(({ data, devices = [], roomWidth, roomLength }: CabinetModelProps) => {
  const group = useRef<THREE.Group>(null)
  const [hovered, setHover] = useState(false)
  const [frontDoorOpen, setFrontDoorOpen] = useState(false)
  const [backDoorOpen, setBackDoorOpen] = useState(false)
  const dispatch = useAppDispatch()
  
  // Performance Optimization: Memoize devices to prevent unnecessary re-renders of children
  // Only update if devices array length or content actually changes
  // We must include all properties that affect rendering position (u_start, u_end)
  const memoizedDevices = useMemo(() => devices, [JSON.stringify(devices)])

  // Optimize selectors to avoid re-renders when other assets are selected
  const isSelected = useAppSelector(state => 
    state.app.selectedAsset?.type === 'cabinet' && state.app.selectedAsset.data.id === data.id
  )

  const isDeviceInside = useAppSelector(state => 
    state.app.selectedAsset?.type === 'device' && (state.app.selectedAsset.data as any).cabinet_id === data.id
  )

  useEffect(() => {
    if (isSelected || isDeviceInside) {
      setFrontDoorOpen(true)
    } else {
      // Auto-close doors when not selected (Mutual Exclusion)
      setFrontDoorOpen(false)
      setBackDoorOpen(false)
    }
  }, [isSelected, isDeviceInside])

  useCursor(hovered)

  // Cabinet dimensions
  const uHeight = data.u_height || 42
  const height = uHeight * 0.04445 + 0.2 // +0.2 for frame/wheels
  const width = 0.6
  const depth = 1.0

  const x = data.position_x - roomLength / 2
  const z = data.position_y - roomWidth / 2

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    console.log('[CabinetModel] Clicked', data.name)
    // Only check for device hits if one of the doors is open
    if (frontDoorOpen || backDoorOpen) {
        // Check if we hit a device behind the door/cabinet structure
        const sortedHits = e.intersections.sort((a, b) => a.distance - b.distance)
        
        for (const hit of sortedHits) {
            let obj = hit.object
            let foundDevice = false
            let deviceData = null
            
            // Traverse up to find userData
            while (obj) {
                if (obj.userData?.type === 'device') {
                    foundDevice = true
                    deviceData = obj.userData.data
                    break
                }
                // Stop if we hit the scene root or loop too far
                if (obj.parent === null) break
                obj = obj.parent
            }
            
            if (foundDevice && deviceData) {
                console.log('[CabinetModel] Delegating Click to Device', deviceData.name)
                e.stopPropagation()
                dispatch(setSelectedAsset({ type: 'device', data: deviceData }))
                return
            }
        }
    }

    e.stopPropagation()
    dispatch(setSelectedAsset({ type: 'cabinet', data }))
  }

  const handleToggleFrontDoor = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    dispatch(setSelectedAsset({ type: 'cabinet', data }))
    setFrontDoorOpen(prev => !prev)
  }

  const handleToggleBackDoor = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    dispatch(setSelectedAsset({ type: 'cabinet', data }))
    setBackDoorOpen(prev => !prev)
  }

  const handleContextMenu = (e: ThreeEvent<MouseEvent>) => {
    // Only check for device hits if one of the doors is open
    if (frontDoorOpen || backDoorOpen) {
        // Check if we hit a device behind the door/cabinet structure
        const sortedHits = e.intersections.sort((a, b) => a.distance - b.distance)
        
        for (const hit of sortedHits) {
            let obj = hit.object
            let foundDevice = false
            let deviceData = null
            
            // Traverse up to find userData
            while (obj) {
                if (obj.userData?.type === 'device') {
                    foundDevice = true
                    deviceData = obj.userData.data
                    break
                }
                if (obj.parent === null) break
                obj = obj.parent
            }
            
            if (foundDevice && deviceData) {
                console.log('[CabinetModel] Delegating Context Menu to Device', deviceData.name)
                e.stopPropagation()
                dispatch(setContextMenu({
                    visible: true,
                    x: e.clientX,
                    y: e.clientY,
                    type: 'device',
                    data: deviceData
                }))
                return
            }
        }
    }

    console.log('[CabinetModel] Context Menu Triggered')
    e.stopPropagation()
    e.nativeEvent?.preventDefault?.()
    dispatch(setContextMenu({
        visible: true,
        x: e.clientX,
        y: e.clientY,
        type: 'cabinet',
        data
    }))
  }

  return (
    <group 
      ref={group} 
      position={[x, height / 2, z]} 
      onClick={handleClick}
      onContextMenu={handleContextMenu}
      onPointerOver={() => setHover(true)}
      onPointerOut={() => setHover(false)}
    >
      <Detailed distances={[0, 15]}>
        <HighDetailCabinet 
            width={width} 
            height={height} 
            depth={depth} 
            uHeight={uHeight} 
            isSelected={isSelected} 
            frontDoorOpen={frontDoorOpen}
            backDoorOpen={backDoorOpen}
            onToggleFrontDoor={handleToggleFrontDoor}
            onToggleBackDoor={handleToggleBackDoor}
            devices={memoizedDevices} 
            theme={TECH_THEME} 
        />
        <LowDetailCabinet 
            width={width} 
            height={height} 
            depth={depth} 
            isSelected={isSelected} 
            theme={TECH_THEME} 
        />
      </Detailed>

      {/* Label */}
      {hovered && (
        <Html position={[0, height / 2 + 0.2, 0]} center zIndexRange={[100, 0]}>
            <div className="bg-slate-900/90 text-white px-2 py-1 rounded text-xs whitespace-nowrap pointer-events-none border border-slate-700 backdrop-blur-sm shadow-lg">
                <span className="text-blue-400 font-bold">{data.code}</span> {data.name} <span className="text-gray-400">({data.u_height}U)</span>
            </div>
        </Html>
      )}
    </group>
  )
}, (prev, next) => {
  // Custom comparison to prevent re-renders when parent fetches new data that is identical
  if (prev.data.id !== next.data.id) return false
  if (JSON.stringify(prev.data) !== JSON.stringify(next.data)) return false
  if (prev.devices?.length !== next.devices?.length) return false
  if (JSON.stringify(prev.devices) !== JSON.stringify(next.devices)) return false
  if (prev.roomWidth !== next.roomWidth) return false
  if (prev.roomLength !== next.roomLength) return false
  return true
})

CabinetModel.displayName = 'CabinetModel'
