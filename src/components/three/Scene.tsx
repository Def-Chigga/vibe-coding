import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerspectiveCamera, BakeShadows, Preload } from '@react-three/drei'
import { Suspense } from 'react'
import { RoomModel } from './RoomModel'
import { DefaultScene } from './DefaultScene'
import { CameraRig } from './CameraRig'
import { LedController } from './LedManager'
import { useAppSelector } from '../../store/hooks'
import { EnvironmentController } from './EnvironmentController'
import { BuildingShell } from './BuildingShell'
import { TECH_THEME } from './constants'

export const Scene = () => {
  const currentRoom = useAppSelector(state => state.app.currentRoom)

  return (
    <div className="w-full h-full relative">
      <Canvas shadows dpr={[1, 1.25]} gl={{ antialias: true, toneMappingExposure: 1.2 }}>
        <Suspense fallback={null}>
          {!currentRoom && <color attach="background" args={[TECH_THEME.colors.dark]} />}
          <LedController />
          <PerspectiveCamera makeDefault position={[0, 2, 6]} fov={45} />
          <OrbitControls 
            makeDefault 
            minPolarAngle={0} 
            maxPolarAngle={Math.PI / 2.1}
            enableDamping
            dampingFactor={0.05}
          />
          <CameraRig />
          
          {/* Dynamic Environment & Lighting System */}
          <EnvironmentController variant={currentRoom ? 'room' : 'default'} />
          
          {/* Room Content */}
          {currentRoom ? (
            <>
              <RoomModel />
              <BuildingShell />
            </>
          ) : (
            <DefaultScene />
          )}

          <BakeShadows />
          <Preload all />
        </Suspense>
      </Canvas>
    </div>
  )
}
