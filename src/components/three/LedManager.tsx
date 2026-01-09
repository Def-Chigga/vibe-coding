import { useFrame } from '@react-three/fiber'
import { ledMaterials } from './LedResources'

export const LedController = () => {
    useFrame((state) => {
        const t = state.clock.getElapsedTime()
        const opacity = 0.6 + Math.sin(t * 4) * 0.4
        
        // Update all shared materials
        ledMaterials.success.opacity = opacity
        ledMaterials.warning.opacity = opacity
        ledMaterials.error.opacity = opacity
        ledMaterials.info.opacity = opacity
    })
    
    return null
}
