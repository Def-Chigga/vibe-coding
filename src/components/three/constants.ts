import * as THREE from 'three'

export const TECH_THEME = {
    colors: {
        primary: '#3f4a5c',
        secondary: '#2a3242',
        highlight: '#d7e3f2',
        accent: '#00a8ff',
        warning: '#ffb020',
        error: '#ff3b5c',
        critical: '#ff3b5c',
        success: '#23ff9a',
        dark: '#0a0e17',
        safety: '#ffb020',
    },
    materials: {
        metal: {
            metalness: 0.8,
            roughness: 0.28,
        },
        matte: {
            metalness: 0.4,
            roughness: 0.6,
        },
        glass: {
            transmission: 0.65,
            roughness: 0.18,
            ior: 1.5,
            thickness: 0.02,
        }
    }
}

export const ledMaterials = {
    success: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.success, transparent: true }),
    warning: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.warning, transparent: true }),
    error: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.error, transparent: true }),
    info: new THREE.MeshBasicMaterial({ color: TECH_THEME.colors.accent, transparent: true }),
}

export const ledGeometries = {
    small: new THREE.CircleGeometry(0.005, 16),
    large: new THREE.CircleGeometry(0.008, 16),
}
