import { useThree } from '@react-three/fiber'
import { useAppSelector } from '../../store/hooks'
import { Vector3 } from 'three'
import gsap from 'gsap'
import { useEffect, useRef } from 'react'
import { Database } from '../../types/database.types'
import { api } from '../../services/api'

type Cabinet = Database['public']['Tables']['cabinets']['Row']

export const CameraRig = () => {
  const { camera, controls } = useThree()
  const selectedAsset = useAppSelector(state => state.app.selectedAsset)
  const currentRoom = useAppSelector(state => state.app.currentRoom)
  const focusTrigger = useAppSelector(state => state.app.focusTrigger)
  const cameraResetTrigger = useAppSelector(state => state.app.cameraResetTrigger)
  const lastResetTrigger = useRef(0)

  useEffect(() => {
    const animateCamera = (position: Vector3, target: Vector3) => {
      // Animate Position
      gsap.to(camera.position, {
        x: position.x,
        y: position.y,
        z: position.z,
        duration: 1.5,
        ease: 'power3.inOut'
      })
  
      // Animate Controls Target
      if (controls) {
         // @ts-expect-error - GSAP modifies internal properties that are read-only in types
         gsap.to(controls.target, {
            x: target.x,
            y: target.y,
            z: target.z,
            duration: 1.5,
            ease: 'power3.inOut'
          })
      }
    }

    // Reset Camera Trigger
    if (cameraResetTrigger > lastResetTrigger.current) {
         lastResetTrigger.current = cameraResetTrigger
         console.log('[CameraRig] Resetting camera view')
         if (currentRoom) {
             animateCamera(new Vector3(0, 10, 10), new Vector3(0, 0, 0))
         }
         return
    }

    if (!selectedAsset) {
      // Reset view to room overview if only room is selected or nothing
      if (currentRoom) {
         animateCamera(new Vector3(0, 10, 10), new Vector3(0, 0, 0))
      }
      return
    }

    const { type, data } = selectedAsset
    
    if (type === 'room') {
       animateCamera(new Vector3(0, 12, 12), new Vector3(0, 0, 0))
    } else if (type === 'cabinet') {
       // Calculate cabinet position
       // This matches CabinetModel logic
       // data is Cabinet
       const cab = data as Cabinet
       const roomLength = currentRoom?.length || 10
       const roomWidth = currentRoom?.width || 8
       
       const x = cab.position_x - roomLength / 2
       const z = cab.position_y - roomWidth / 2
       const y = (cab.u_height * 0.04445) / 2
       
       // Focus on cabinet front
       const target = new Vector3(x, y, z)
       const position = new Vector3(x, y + 1, z + 3) // Front view
       
       animateCamera(position, target)
    } else if (type === 'device') {
       const device: any = data
       const run = async () => {
         try {
           if (!device.cabinet_id) return
           const cab = await api.getCabinetById(device.cabinet_id)
           const roomLength = currentRoom?.length || 10
           const roomWidth = currentRoom?.width || 8
           const x = cab.position_x - roomLength / 2
           const z = cab.position_y - roomWidth / 2
           const y = (cab.u_height * 0.04445) / 2
           const target = new Vector3(x, y, z)
       const position = new Vector3(x, y + 0.6, z + 2.2)
       animateCamera(position, target)
      } catch (error) {
        console.error(error)
      }
      }
      run()
    }

  }, [selectedAsset, currentRoom, camera, controls, focusTrigger, cameraResetTrigger])

  return null
}
