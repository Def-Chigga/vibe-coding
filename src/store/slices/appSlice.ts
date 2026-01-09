import { createSlice, PayloadAction } from '@reduxjs/toolkit'
import { Database } from '../../types/database.types'

type Station = Database['public']['Tables']['stations']['Row']
type Room = Database['public']['Tables']['rooms']['Row']
type Cabinet = Database['public']['Tables']['cabinets']['Row']
type Device = Database['public']['Tables']['devices']['Row']
type Alarm = Database['public']['Tables']['alarms']['Row']

interface AppState {
  activeAlarms: Alarm[]
  currentStation: Station | null
  currentRoom: Room | null
  selectedAsset: {
    type: 'station' | 'room' | 'cabinet' | 'device'
    data: Station | Room | Cabinet | Device
  } | null
  isSidebarCollapsed: boolean
  isSceneLoading: boolean
  sceneRefreshTrigger: number
  focusTrigger: number
  cameraResetTrigger: number
  openHistoryTrigger: number
  contextMenu: {
    visible: boolean
    x: number
    y: number
    type: 'station' | 'room' | 'cabinet' | 'device' | null
    data: Station | Room | Cabinet | Device | null
  }
  modal: {
    open: boolean
    type: 'station' | 'room' | 'cabinet' | 'device' | null
    mode: 'create' | 'edit'
    data: any | null
    parentId?: string
  }
  simulation: {
    active: boolean
    speed: number
    intensity: number
    targetDeviceId?: string
    alarmLevel?: 'critical' | 'major' | 'minor' | 'info'
  }
}

const initialState: AppState = {
  activeAlarms: [],
  currentStation: null,
  currentRoom: null,
  selectedAsset: null,
  isSidebarCollapsed: false,
  isSceneLoading: false,
  sceneRefreshTrigger: 0,
  focusTrigger: 0,
  cameraResetTrigger: 0,
  openHistoryTrigger: 0,
  contextMenu: {
    visible: false,
    x: 0,
    y: 0,
    type: null,
    data: null
  },
  modal: {
    open: false,
    type: null,
    mode: 'create',
    data: null
  },
  simulation: {
    active: false,
    speed: 1,
    intensity: 1
  }
}

export const appSlice = createSlice({
  name: 'app',
  initialState,
  reducers: {
    setActiveAlarms: (state, action: PayloadAction<Alarm[]>) => {
      state.activeAlarms = action.payload
    },
    setCurrentStation: (state, action: PayloadAction<Station | null>) => {
      state.currentStation = action.payload
    },
    setCurrentRoom: (state, action: PayloadAction<Room | null>) => {
      state.currentRoom = action.payload
    },
    setSelectedAsset: (state, action: PayloadAction<AppState['selectedAsset']>) => {
      state.selectedAsset = action.payload
    },
    toggleSidebar: (state) => {
      state.isSidebarCollapsed = !state.isSidebarCollapsed
    },
    setSidebarCollapsed: (state, action: PayloadAction<boolean>) => {
      state.isSidebarCollapsed = action.payload
    },
    setIsSceneLoading: (state, action: PayloadAction<boolean>) => {
      state.isSceneLoading = action.payload
    },
    triggerSceneRefresh: (state) => {
      state.sceneRefreshTrigger += 1
    },
    triggerFocus: (state) => {
      state.focusTrigger += 1
    },
    triggerCameraReset: (state) => {
      state.cameraResetTrigger += 1
    },
    triggerOpenHistory: (state) => {
      state.openHistoryTrigger += 1
    },
    setContextMenu: (state, action: PayloadAction<AppState['contextMenu']>) => {
      state.contextMenu = action.payload
    },
    closeContextMenu: (state) => {
      state.contextMenu.visible = false
    },
    setModalState: (state, action: PayloadAction<AppState['modal']>) => {
      state.modal = action.payload
    },
    closeModal: (state) => {
      state.modal.open = false
      state.modal.data = null
    },
    setSimulation: (state, action: PayloadAction<AppState['simulation']>) => {
      state.simulation = action.payload
    }
  },
})

export const { 
    setActiveAlarms,
    setCurrentStation, 
    setCurrentRoom, 
    setSelectedAsset, 
    toggleSidebar, 
    setSidebarCollapsed, 
    setIsSceneLoading, 
    triggerSceneRefresh, 
    triggerFocus,
    triggerCameraReset,
    triggerOpenHistory,
    setContextMenu, 
    closeContextMenu,
    setModalState,
    closeModal,
    setSimulation
} = appSlice.actions
export default appSlice.reducer
