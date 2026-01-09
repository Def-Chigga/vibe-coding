import { useEffect, useState } from 'react'
import { Descriptions, Spin } from 'antd'
import { api } from '../../services/api'
import { ENTITY_TYPES, DEVICE_TYPES } from '../../constants/dictionaries'
import { Database } from '../../types/database.types'
import dayjs from 'dayjs'
import { useAppSelector } from '../../store/hooks'

type Cabinet = Database['public']['Tables']['cabinets']['Row']
type Device = Database['public']['Tables']['devices']['Row']

interface AssetDetailsContentProps {
    type: 'station' | 'room' | 'cabinet' | 'device'
    data: any
}

export const AssetDetailsContent = ({ type, data }: AssetDetailsContentProps) => {
    const [loading, setLoading] = useState(false)
    const [relatedName, setRelatedName] = useState<string>('-')
    const currentRoom = useAppSelector(state => state.app.currentRoom)
    
    useAppSelector(state => state.app.activeAlarms)

    useEffect(() => {
        const fetchRelated = async () => {
            if (type === 'cabinet' && data.room_id) {
                if (currentRoom && currentRoom.id === data.room_id) {
                    setRelatedName(currentRoom.name)
                    return
                }

                setLoading(true)
                try {
                    const room = await api.getRoomById(data.room_id)
                    setRelatedName(room?.name || '未知机房')
                } catch {
                    setRelatedName('未知机房')
                } finally {
                    setLoading(false)
                }
            } else if (type === 'device' && data.cabinet_id) {
                setLoading(true)
                try {
                    const cabinet = await api.getCabinetById(data.cabinet_id)
                    setRelatedName(cabinet?.name || '未知机柜')
                } catch {
                    setRelatedName('未知机柜')
                } finally {
                    setLoading(false)
                }
            } else if (type === 'room' && data.station_id) {
                 // Skip station fetch for now
                 setLoading(false)
            }
        }

        fetchRelated()
    }, [type, data, currentRoom])

    const renderContent = () => {
        if (type === 'cabinet') {
            const cabinet = data as Cabinet
            return (
                <Descriptions column={1} size="small" bordered className="text-gray-300">
                    <Descriptions.Item label="名称">{cabinet.name}</Descriptions.Item>
                    <Descriptions.Item label="编号">{cabinet.code}</Descriptions.Item>
                    <Descriptions.Item label="类型">{ENTITY_TYPES[type]}</Descriptions.Item>
                    <Descriptions.Item label="总U数">{cabinet.u_height}U</Descriptions.Item>
                    <Descriptions.Item label="所属机房">{loading ? <Spin size="small" /> : relatedName}</Descriptions.Item>
                    <Descriptions.Item label="生产厂家">{cabinet.manufacturer || '-'}</Descriptions.Item>
                    <Descriptions.Item label="型号">{cabinet.model || '-'}</Descriptions.Item>
                    <Descriptions.Item label="用途">{cabinet.usage_type || '-'}</Descriptions.Item>
                    <Descriptions.Item label="位置">X: {cabinet.position_x}, Y: {cabinet.position_y}</Descriptions.Item>
                    <Descriptions.Item label="投用日期">{cabinet.usage_date ? dayjs(cabinet.usage_date).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
                    <Descriptions.Item label="备注">{cabinet.remark || '-'}</Descriptions.Item>
                </Descriptions>
            )
        } else if (type === 'device') {
            const device = data as Device
            return (
                <Descriptions column={1} size="small" bordered className="text-gray-300">
                    <Descriptions.Item label="名称">{device.name}</Descriptions.Item>
                    <Descriptions.Item label="编号">{device.code}</Descriptions.Item>
                    <Descriptions.Item label="类型">{DEVICE_TYPES[device.type as keyof typeof DEVICE_TYPES] || device.type}</Descriptions.Item>
                    <Descriptions.Item label="所属机柜">{loading ? <Spin size="small" /> : relatedName}</Descriptions.Item>
                    <Descriptions.Item label="U位信息">{device.u_start}U - {device.u_end}U</Descriptions.Item>
                    {/* <Descriptions.Item label="状态">
                         <Tag color={
                            status === 'normal' ? 'success' :
                            status === 'warning' ? 'warning' :
                            status === 'error' ? 'error' : 'default'
                        }>
                            {DEVICE_STATUSES[status as keyof typeof DEVICE_STATUSES] || '正常'}
                        </Tag>
                    </Descriptions.Item> */}
                    <Descriptions.Item label="生产厂家">{device.manufacturer || '-'}</Descriptions.Item>
                    <Descriptions.Item label="型号">{device.model || '-'}</Descriptions.Item>
                    <Descriptions.Item label="负责人">{device.user || '-'}</Descriptions.Item>
                    <Descriptions.Item label="备注">{device.remark || '-'}</Descriptions.Item>
                </Descriptions>
            )
        } else {
             // Fallback for other types
             return <div className="text-gray-400">暂无详情</div>
        }
    }

    return (
        <div className="max-h-[60vh] overflow-y-auto pr-2">
            {renderContent()}
        </div>
    )
}
