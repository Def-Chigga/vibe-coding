import { Spin, Button, Tooltip } from 'antd'
import { Scene } from '../three/Scene'
import { AssetTree } from './AssetTree'
import { RightPanel } from './RightPanel'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setSidebarCollapsed, setSelectedAsset, triggerFocus, triggerOpenHistory, triggerCameraReset } from '../../store/slices/appSlice'
import { GlobalModalContainer } from '../modals/GlobalModalContainer'
import { SceneContextMenu } from '../ui/SceneContextMenu'
import { useEffect, useState } from 'react'
import { Dashboard } from '../visualization/Dashboard'
import { BarChart3, ChevronLeft, ChevronRight, Activity, Clock } from 'lucide-react'
import { SceneGuidePanel } from '../ui/SceneGuidePanel'
import dayjs from 'dayjs'

export const MainLayout = () => {
  const collapsed = useAppSelector(state => state.app.isSidebarCollapsed)
  const isSceneLoading = useAppSelector(state => state.app.isSceneLoading)
  const dispatch = useAppDispatch()
  const selectedAsset = useAppSelector(state => state.app.selectedAsset)
  const [dashboardVisible, setDashboardVisible] = useState(false)
  const [currentTime, setCurrentTime] = useState(dayjs().format('YYYY-MM-DD HH:mm:ss'))
  const [showQuickGuide, setShowQuickGuide] = useState(true)

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(dayjs().format('YYYY-MM-DD HH:mm:ss'))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  useEffect(() => {
    const t = window.setTimeout(() => setShowQuickGuide(false), 12000)
    return () => window.clearTimeout(t)
  }, [])

  const setCollapsed = (val: boolean) => dispatch(setSidebarCollapsed(val))
  const leftDockWidth = collapsed ? 44 : 360
  const guideLeft = 14 + leftDockWidth + 12

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'f') {
        if (selectedAsset) dispatch(triggerFocus())
      } else if (e.key.toLowerCase() === 'r') {
        dispatch(setSelectedAsset(null))
        dispatch(triggerCameraReset())
      } else if (e.key === 'Escape') {
        dispatch(setSelectedAsset(null))
      } else if (e.key.toLowerCase() === 'h') {
        dispatch(triggerOpenHistory())
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dispatch, selectedAsset])

  return (
    <div className="app-shell">
      <GlobalModalContainer />
      <SceneContextMenu />
      <header id="guide-header" className="relative bg-[#0a0e17]/90 backdrop-blur-md border-b border-white/5 z-50 h-16 flex-none">
        {/* Decorative elements */}
        <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/50 to-transparent" />
        <div className="absolute top-0 left-0 w-32 h-[1px] bg-gradient-to-r from-cyan-500/50 to-transparent" />
        <div className="absolute top-0 right-0 w-32 h-[1px] bg-gradient-to-l from-cyan-500/50 to-transparent" />

        <div className="flex items-center justify-between h-full px-6">
          {/* Left: Title Area */}
          <div id="guide-header-title" className="flex items-center gap-4">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-cyan-900/50 to-blue-900/50 border border-cyan-500/30 flex items-center justify-center shadow-[0_0_15px_rgba(6,182,212,0.2)]">
              <Activity className="text-cyan-400" size={24} />
            </div>
            <div className="flex flex-col">
              <div className="text-xl font-bold tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-white to-cyan-100 font-['Rajdhani']">
                新能源场站数字孪生安全监测系统
              </div>
              <div className="flex items-center gap-3">
                <span className="text-[10px] text-cyan-400/60 tracking-[0.2em] uppercase font-mono">
                  Digital Twin Safety Monitor
                </span>
                <div className="h-3 w-[1px] bg-white/10" />
                <div className="flex items-center gap-1.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                  </span>
                  <span className="text-[10px] text-emerald-400/80 font-mono tracking-wider">SYSTEM ONLINE</span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Controls & Info */}
          <div className="flex items-center gap-6">
            {/* Time Display */}
            <div className="hidden md:flex items-center gap-3 px-4 py-1.5 rounded-full bg-white/5 border border-white/5">
              <Clock size={14} className="text-cyan-400/70" />
              <div className="flex flex-col items-end leading-none">
                <div className="text-sm font-mono font-bold text-cyan-50">
                  {currentTime.split(' ')[1]}
                </div>
                <div className="text-[10px] text-cyan-400/50 font-mono">
                  {currentTime.split(' ')[0]}
                </div>
              </div>
            </div>

            <div className="h-8 w-[1px] bg-white/10" />

            <Tooltip title="资产可视化大屏">
              <Button
                id="guide-dashboard-button"
                type="text"
                size="large"
                icon={<BarChart3 size={20} />}
                className="!text-cyan-100/80 hover:!text-cyan-400 hover:!bg-cyan-500/10 !flex !items-center !justify-center"
                onClick={() => setDashboardVisible(true)}
              >
                <span className="hidden sm:inline ml-1 font-mono">资产统计</span>
              </Button>
            </Tooltip>
          </div>
        </div>
      </header>
      
      <Dashboard visible={dashboardVisible} onClose={() => setDashboardVisible(false)} />
      
      <div className="app-main">
        <div id="guide-scene-viewport" className="scene-layer">
          <Scene />
        </div>

        <div className="overlay-layer">
          <div id="guide-scene-guide-panel" style={{ position: 'absolute', top: 14, left: guideLeft, width: 320, zIndex: 25 }}>
            <SceneGuidePanel />
          </div>
          {showQuickGuide && (
            <div className="absolute left-1/2 -translate-x-1/2 bottom-6 z-40 pointer-events-none">
              <div className="holo-panel px-4 py-2 text-xs text-white/90 border border-cyan-500/20 shadow-[0_0_26px_rgba(0,168,255,0.18)]">
                <span className="text-cyan-300 font-medium">操作：</span>
                <span>左键拖动旋转 · 右键拖动平移 · 滚轮缩放 · 右键机柜/设备打开菜单</span>
              </div>
            </div>
          )}
          {collapsed && (
            <div id="guide-expand-asset-tree-button" className="holo-panel absolute top-[14px] left-[14px] z-30 w-[44px] h-[44px] flex items-center justify-center">
              <Tooltip title="展开资产列表" placement="right">
                <Button
                  type="text"
                  size="small"
                  icon={<ChevronRight size={18} />}
                  className="text-white/80 hover:text-white hover:bg-white/5"
                  onClick={() => setCollapsed(false)}
                />
              </Tooltip>
            </div>
          )}

          <div id="guide-asset-tree-dock" className="holo-panel dock-left" style={{ transform: `translateX(${collapsed ? '-120%' : 0})`, transformOrigin: 'top left', transitionDuration: '0.75s' }}>
              <div className="holo-titlebar">
                <div className="holo-title">
                  <span className="led" style={{ color: 'var(--sci-accent)', background: 'var(--sci-accent)' }} />
                  资产列表
                </div>
                <Button
                  type="text"
                  size="small"
                  icon={<ChevronLeft size={18} />}
                  className="text-white/70 hover:text-white hover:bg-white/5"
                  onClick={() => setCollapsed(true)}
                />
              </div>

              <div className="holo-content flex-1 min-h-0">
                <div className="h-full overflow-auto sci-scroll">
                  <AssetTree />
                </div>
              </div>
            </div>

          <RightPanel />

          {isSceneLoading && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/55 backdrop-blur-sm">
              <div className="holo-panel px-6 py-5 flex flex-col items-center gap-3">
                <Spin size="large" />
                <div className="sci-metric text-[18px] text-white/90 tracking-[0.16em]">SCENE LOADING</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
