import * as THREE from 'three'
import { TECH_THEME } from './constants'

// Create shared materials
export const ledMaterials = {
    success: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.success, transparent: true }),
    warning: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.warning, transparent: true }),
    error: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.error, transparent: true }),
    info: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.accent, transparent: true }),
}

// Create shared geometries
export const ledGeometries = {
    small: new THREE.CircleGeometry(0.005, 16),
    large: new THREE.CircleGeometry(0.008, 16),
}
