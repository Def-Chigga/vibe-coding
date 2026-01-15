import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { closeContextMenu, setModalState, triggerSceneRefresh, setActiveAlarms, setSimulation } from '../../store/slices/appSlice'
import { Modal, message } from 'antd'
import { EyeOutlined, EditOutlined, DeleteOutlined, ExclamationCircleOutlined, PlusOutlined, CheckCircleOutlined } from '@ant-design/icons'
import { api } from '../../services/api'

import { AssetDetailsContent } from './AssetDetailsContent'

export const SceneContextMenu = () => {
    const { visible, x, y, type, data } = useAppSelector(state => state.app.contextMenu)
    const activeAlarms = useAppSelector(state => state.app.activeAlarms)
    const activeAlarm = type === 'device' && data ? activeAlarms.find(a => a.device_id === data.id && a.status === 'active') : null
    const dispatch = useAppDispatch()
    const [modal, contextHolder] = Modal.useModal()
    const menuRef = useRef<HTMLDivElement>(null)
    const [pos, setPos] = useState<{ left: number; top: number }>({ left: 0, top: 0 })
    const [isPositioned, setIsPositioned] = useState(false)

    const [processing, setProcessing] = useState(false)

    const handleAcknowledge = () => {
        if (!activeAlarm) return
        modal.confirm({
            title: '确认告警?',
            icon: <ExclamationCircleOutlined />,
            content: processing ? '正在处理...' : '确认后该告警将被标记为已处理',
            okText: '确认',
            cancelText: '取消',
            okButtonProps: { loading: processing },
            rootClassName: 'tech-modal',
            onOk: async () => {
                setProcessing(true)
                try {
                    await api.updateAlarm(activeAlarm.id, { status: 'resolved' })
                    message.success('告警已确认')
                    dispatch(setActiveAlarms(activeAlarms.filter(a => a.id !== activeAlarm.id)))
                    dispatch(setSimulation({ active: false, speed: 1, intensity: 1 }))
                    dispatch(closeContextMenu())
                } catch (e) {
                    message.error(e instanceof Error ? e.message : '操作失败')
                } finally {
                    setProcessing(false)
                }
            }
        })
    }

    // Close on click outside
    useEffect(() => {
        const handleClick = (e: MouseEvent) => {
            if (e.defaultPrevented) return
            
            if (visible && menuRef.current && !menuRef.current.contains(e.target as Node)) {
                dispatch(closeContextMenu())
            }
        }
        
        if (visible) {
          // Add listener with delay to avoid immediate close from the triggering click
          setTimeout(() => {
            document.addEventListener('click', handleClick)
            document.addEventListener('contextmenu', handleClick)
          }, 0)
        }
        return () => {
            document.removeEventListener('click', handleClick)
            document.removeEventListener('contextmenu', handleClick)
        }
    }, [visible, dispatch])

    useLayoutEffect(() => {
        if (!visible) {
            setIsPositioned(false)
            return
        }
        setPos({ left: x, top: y })
        
        const updatePosition = () => {
            const el = menuRef.current
            if (!el) return
            const rect = el.getBoundingClientRect()
            const vw = window.innerWidth
            const vh = window.innerHeight
            const margin = 10
            
            const width = rect.width
            const height = rect.height

            let left = x
            let top = y

            // Adjust for right edge overflow
            if (left + width > vw - margin) {
                left = (vw - margin) - width
            }
            // Adjust for bottom edge overflow
            if (top + height > vh - margin) {
                top = (vh - margin) - height
            }
            
            // Adjust for left/top edge (ensure not negative)
            if (left < margin) left = margin
            if (top < margin) top = margin

            setPos({ left, top })
            setIsPositioned(true)
        }

        updatePosition()
    }, [visible, x, y])

    const handleView = () => {
        dispatch(closeContextMenu())
        
        modal.info({
            title: <span className="text-tech-highlight">{data?.name} 详情</span>,
            content: <AssetDetailsContent type={type as any} data={data} />,
            icon: <EyeOutlined className="text-primary" />,
            maskClosable: true,
            rootClassName: 'tech-modal',
            width: Math.min(560, window.innerWidth - 24),
            okText: '关闭'
        })
    }

    const handleAdd = () => {
        let modalType: 'station' | 'room' | 'cabinet' | 'device' | null = null
        
        if (type === 'station') modalType = 'room'
        else if (type === 'room') modalType = 'cabinet'
        else if (type === 'cabinet') modalType = 'device'
        
        if (modalType) {
            dispatch(setModalState({
                open: true,
                mode: 'create',
                type: modalType,
                data: null,
                parentId: data?.id
            }))
            dispatch(closeContextMenu())
        }
    }

    const handleEdit = () => {
        dispatch(setModalState({
            open: true,
            mode: 'edit',
            type: type as any,
            data
        }))
        dispatch(closeContextMenu())
    }

    const handleDelete = () => {
        modal.confirm({
            title: '确认删除?',
            icon: <ExclamationCircleOutlined />,
            content: processing ? '正在删除...' : `确定要删除这个${type === 'cabinet' ? '机柜' : '设备'}吗?`,
            rootClassName: 'tech-modal',
            okButtonProps: { loading: processing },
            onOk: async () => {
                setProcessing(true)
                try {
                    if (type === 'cabinet') await api.deleteCabinet(data!.id)
                    else if (type === 'device') await api.deleteDevice(data!.id)
                    
                    message.success('删除成功')
                    dispatch(triggerSceneRefresh())
                    dispatch(closeContextMenu())
                } catch (e) {
                    message.error(e instanceof Error ? e.message : '删除失败')
                } finally {
                    setProcessing(false)
                }
            }
        })
    }

    if (!visible || !type || !data) return contextHolder

    console.log('[SceneContextMenu] Rendering menu for:', type, data.name)

    return (
        <>
            {contextHolder}
            <div 
                ref={menuRef}
                className={`fixed z-50 py-1 min-w-[160px] rounded-xl border border-sky-500/20 bg-slate-900/85 backdrop-blur-xl shadow-2xl overflow-hidden ${isPositioned ? 'animate-fade-in' : ''}`}
                style={{ left: pos.left, top: pos.top, visibility: isPositioned ? 'visible' : 'hidden' }}
            >
            <div className="px-3 py-2 text-gray-400 text-xs border-b border-slate-700/50 mb-1">
                {data.name}
            </div>
            {activeAlarm && (
                <div onClick={handleAcknowledge} className="px-3 py-2 text-yellow-400 hover:bg-white/5 cursor-pointer flex items-center gap-2 transition-colors text-sm">
                    <CheckCircleOutlined /> 确认告警
                </div>
            )}
            <div onClick={handleView} className="px-3 py-2 text-gray-200 hover:bg-white/5 cursor-pointer flex items-center gap-2 transition-colors text-sm">
                <EyeOutlined /> 查看详情
            </div>
            {(type === 'station' || type === 'room' || type === 'cabinet') && (
                <div onClick={handleAdd} className="px-3 py-2 text-gray-200 hover:bg-white/5 cursor-pointer flex items-center gap-2 transition-colors text-sm">
                    <PlusOutlined /> 新增资产
                </div>
            )}
            <div onClick={handleEdit} className="px-3 py-2 text-gray-200 hover:bg-white/5 cursor-pointer flex items-center gap-2 transition-colors text-sm">
                <EditOutlined /> 编辑资产
            </div>
            <div onClick={handleDelete} className="px-3 py-2 text-red-400 hover:bg-white/5 cursor-pointer flex items-center gap-2 transition-colors text-sm">
                <DeleteOutlined /> 删除资产
            </div>
        </div>
        </>
    )
}
