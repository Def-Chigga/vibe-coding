import { Badge, Button, Divider } from 'antd'
import { AimOutlined, ZoomInOutlined, DragOutlined, ThunderboltOutlined, EyeOutlined } from '@ant-design/icons'
import { driver } from 'driver.js'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setSidebarCollapsed } from '../../store/slices/appSlice'
import { useCallback, useRef } from 'react'

export const SceneGuidePanel = () => {
  const dispatch = useAppDispatch()
  const selectedAsset = useAppSelector(state => state.app.selectedAsset)
  const simulation = useAppSelector(state => state.app.simulation)
  const sidebarCollapsed = useAppSelector(state => state.app.isSidebarCollapsed)
  const startingRef = useRef(false)

  const stage = (() => {
    if (simulation.active) return '告警处理'
    if (!selectedAsset) return '基础浏览'
    if (selectedAsset.type === 'cabinet' || selectedAsset.type === 'device') return '设备操作'
    return '基础浏览'
  })()

  const startGuide = useCallback(() => {
    if (startingRef.current) return
    startingRef.current = true

    if (sidebarCollapsed) dispatch(setSidebarCollapsed(false))

    const delay = sidebarCollapsed ? 850 : 0
    window.setTimeout(() => {
      const steps = [
        {
          popover: {
            title: '欢迎使用数字孪生系统',
            description: '<p style="margin-bottom:12px">开始一段快速的操作指引，了解系统核心功能。</p>'
          },
        },
        {
          element: '#guide-header-title',
          popover: {
            title: '系统概览',
            description: '这里展示系统名称与运行状态。',
          },
        },
        {
          element: '#guide-dashboard-button',
          popover: {
            title: '资产统计大屏',
            description: '点击打开资产数据可视化大屏。',
            side: 'bottom',
            align: 'end',
          },
        },
        {
          element: '#guide-asset-tree-dock',
          popover: {
            title: '资产树',
            description: '在这里按场站/机房/机柜/设备层级浏览与选择资产。',
            side: 'right',
            align: 'start',
          },
        },
        {
          element: '#guide-scene-viewport',
          popover: {
            title: '三维场景',
            description: '左键旋转、右键平移、滚轮缩放；右键机柜/设备打开菜单。',
            side: 'top',
            align: 'center',
          },
        },
        {
          element: '#guide-right-panel',
          popover: {
            title: '资产监控面板',
            description: '查看选中资产详情与实时告警信息。',
            side: 'left',
            align: 'start',
          },
        },
        {
          element: '#guide-alarm-refresh',
          popover: {
            title: '刷新告警',
            description: '手动刷新最新的告警数据。',
            side: 'left',
          },
        },
        {
          element: '#guide-alarm-simulate',
          popover: {
            title: '故障模拟',
            description: '模拟生成随机设备故障以测试告警响应。',
            side: 'left',
          },
        },
        {
          element: '#guide-alarm-history',
          popover: {
            title: '告警历史',
            description: '查看与检索过往的所有历史告警记录。',
            side: 'left',
          },
        },
        {
          element: '#guide-scene-guide-panel',
          popover: {
            title: '操作指引',
            description: '随时从这里再次打开引导，或查看快捷键提示。',
            side: 'right',
            align: 'start',
          },
        },
      ].filter((s: any) => {
        if (!s?.element) return true
        if (typeof s.element === 'string') return !!document.querySelector(s.element)
        return true
      })

      const d = driver({
        showProgress: true,
        allowClose: true,
        steps,
        nextBtnText: '下一步',
        prevBtnText: '上一步',
        doneBtnText: '完成',
        closeBtnText: '关闭',
      } as any)
      
      driverObj.current = d
      d.drive()
      startingRef.current = false
    }, delay)
  }, [dispatch, sidebarCollapsed])

  // Auto start guide on mount
  const mountedRef = useRef(false)
  const driverObj = useRef<any>(null)
  
  if (!mountedRef.current) {
    mountedRef.current = true
    // Use timeout to ensure DOM is ready
    setTimeout(() => startGuide(), 1500)
  }

  const Shortcut = ({ k, desc }: { k: string; desc: string }) => (
    <div className="flex items-center justify-between text-xs text-gray-300">
      <span className="px-1.5 py-0.5 rounded bg-slate-800 border border-slate-700">{k}</span>
      <span className="ml-2 text-gray-400">{desc}</span>
    </div>
  )

  return (
    <div className="holo-panel min-w-[260px] max-w-[300px] p-3 text-white">
      <div className="flex items-center justify-between">
        <div className="font-medium text-sm flex items-center gap-2">
            <span className="w-1 h-4 bg-blue-500 rounded-sm"></span>
            场景操作指引
        </div>
        <div className="flex items-center gap-2">
          <Button size="small" type="text" className="text-white/70 hover:text-white hover:bg-white/5" onClick={startGuide}>
            引导
          </Button>
          <Badge color={stage === '告警处理' ? 'red' : stage === '设备操作' ? 'gold' : 'blue'} text={<span className="text-white/80">{stage}</span>} />
        </div>
      </div>

      <Divider className="my-2 border-slate-700/50" />

      <div className="space-y-2">
        <div className="flex items-center gap-2 text-xs text-gray-300">
          <AimOutlined className="text-blue-400" />
          <span>旋转：按住左键拖动</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-300">
          <ZoomInOutlined className="text-teal-400" />
          <span>缩放：鼠标滚轮</span>
        </div>
        <div className="flex items-center gap-2 text-xs text-gray-300">
          <DragOutlined className="text-cyan-400" />
          <span>平移：按住右键拖动</span>
        </div>
      </div>

      {stage === '设备操作' && (
        <>
          <Divider className="my-2 border-slate-700" />
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-gray-300">
              <EyeOutlined className="text-yellow-400" />
              <span>右键设备/机柜打开菜单，支持查看/编辑/新增</span>
            </div>
            <Shortcut k="F" desc="聚焦选中资产" />
            <Shortcut k="R" desc="重置视角" />
            <Shortcut k="Esc" desc="取消选择" />
          </div>
        </>
      )}

      {stage === '告警处理' && (
        <>
          <Divider className="my-2 border-slate-700" />
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs text-gray-300">
              <ThunderboltOutlined className="text-red-400" />
              <span>设备告警高亮闪烁，点右键可确认处理</span>
            </div>
            <Shortcut k="F" desc="聚焦告警设备" />
            <Shortcut k="H" desc="打开告警历史" />
          </div>
        </>
      )}
    </div>
  )
}
