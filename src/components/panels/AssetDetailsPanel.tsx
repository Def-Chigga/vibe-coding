import { Descriptions, Tag, Spin, Empty } from 'antd'
import { useAppSelector } from '../../store/hooks'
import { Database } from '../../types/database.types'
import dayjs from 'dayjs'
import { useState, useEffect } from 'react'
import { DEVICE_STATUSES, DEVICE_TYPES } from '../../constants/dictionaries'
import { api } from '../../services/api'

type Station = Database['public']['Tables']['stations']['Row']
type Room = Database['public']['Tables']['rooms']['Row']
type Cabinet = Database['public']['Tables']['cabinets']['Row']
type Device = Database['public']['Tables']['devices']['Row']

export const AssetDetailsPanel = () => {
  const selectedAsset = useAppSelector(state => state.app.selectedAsset)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (selectedAsset) {
      setLoading(true)
      const timer = setTimeout(() => setLoading(false), 300) // Simulate transition
      return () => clearTimeout(timer)
    }
  }, [selectedAsset])

  if (!selectedAsset) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-gray-500">
        <Empty description="请选择一个资产查看详情" image={Empty.PRESENTED_IMAGE_SIMPLE} />
      </div>
    )
  }

  const { type, data } = selectedAsset

  const renderContent = () => {
    if (type === 'station') {
      const station = data as Station
      return (
        <Descriptions column={1} size="small" bordered className="text-gray-300">
          <Descriptions.Item label="名称">{station.name}</Descriptions.Item>
          <Descriptions.Item label="编号">{station.code}</Descriptions.Item>
          <Descriptions.Item label="负责人">{station.manager || '-'}</Descriptions.Item>
          <Descriptions.Item label="电话">{station.phone || '-'}</Descriptions.Item>
          <Descriptions.Item label="备注">{station.remark || '-'}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{dayjs(station.created_at).format('YYYY-MM-DD HH:mm')}</Descriptions.Item>
        </Descriptions>
      )
    } else if (type === 'room') {
      const room = data as Room
      return (
        <Descriptions column={1} size="small" bordered>
          <Descriptions.Item label="名称">{room.name}</Descriptions.Item>
          <Descriptions.Item label="编号">{room.code}</Descriptions.Item>
          <Descriptions.Item label="尺寸">{room.length}m x {room.width}m</Descriptions.Item>
          <Descriptions.Item label="容量">{room.capacity || 0} 机柜</Descriptions.Item>
          <Descriptions.Item label="用途">{room.usage_type || '-'}</Descriptions.Item>
          <Descriptions.Item label="投用日期">{room.usage_date ? dayjs(room.usage_date).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
          <Descriptions.Item label="备注">{room.remark || '-'}</Descriptions.Item>
        </Descriptions>
      )
    } else if (type === 'cabinet') {
      const cabinet = data as Cabinet
      return (
        <Descriptions column={1} size="small" bordered>
          <Descriptions.Item label="名称">{cabinet.name}</Descriptions.Item>
          <Descriptions.Item label="编号">{cabinet.code}</Descriptions.Item>
          <Descriptions.Item label="高度">{cabinet.u_height} U</Descriptions.Item>
          <Descriptions.Item label="坐标">({cabinet.position_x}, {cabinet.position_y})</Descriptions.Item>
          <Descriptions.Item label="用途">{cabinet.usage_type || '-'}</Descriptions.Item>
          <Descriptions.Item label="投用日期">{cabinet.usage_date ? dayjs(cabinet.usage_date).format('YYYY-MM-DD') : '-'}</Descriptions.Item>
          <Descriptions.Item label="厂商">{cabinet.manufacturer || '-'}</Descriptions.Item>
          <Descriptions.Item label="型号">{cabinet.model || '-'}</Descriptions.Item>
          <Descriptions.Item label="备注">{cabinet.remark || '-'}</Descriptions.Item>
        </Descriptions>
      )
    } else if (type === 'device') {
      return <DeviceDetails device={data as Device} />
    }
  }

  return (
    <div className="relative h-full">
        {loading ? (
            <div className="flex justify-center p-8"><Spin /></div>
        ) : (
            <div className="text-gray-300 detail-descriptions">
                {renderContent()}
            </div>
        )}
    </div>
  )
}

const DeviceDetails = ({ device }: { device: Device }) => {
  const [metrics, setMetrics] = useState<{ cpu: number; temp: number; net: number }>({ cpu: 12, temp: 36, net: 120 })
  const [faults, setFaults] = useState<Database['public']['Tables']['alarms']['Row'][]>([])
  
  useEffect(() => {
    let timer: number | undefined
    timer = window.setInterval(() => {
      setMetrics(prev => ({
        cpu: Math.max(0, Math.min(100, prev.cpu + (Math.random() - 0.5) * 10)),
        temp: Math.max(20, Math.min(90, prev.temp + (Math.random() - 0.5) * 3)),
        net: Math.max(0, Math.min(1000, prev.net + (Math.random() - 0.5) * 50)),
      }))
    }, 1000)
    
    api.getAlarmsByDevice(device.id).then(setFaults).catch(console.error)
    
    return () => { if (timer) {
      window.clearInterval(timer)
      timer = null
    } }
  }, [device.id])

  return (
    <div className="space-y-3">
      <Descriptions column={1} size="small" bordered>
        <Descriptions.Item label="名称">{device.name}</Descriptions.Item>
        <Descriptions.Item label="编号">{device.code}</Descriptions.Item>
        <Descriptions.Item label="类型">
          <Tag color="blue">
            {DEVICE_TYPES[device.type as keyof typeof DEVICE_TYPES] || device.type}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="位置">{device.u_start}U - {device.u_end}U</Descriptions.Item>
        <Descriptions.Item label="用户">{device.user || '-'}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <Tag color={
            device.status === 'normal' ? 'success' : 
            device.status === 'warning' ? 'warning' : 
            device.status === 'error' ? 'error' : 'default'
          }>
            {DEVICE_STATUSES[device.status as keyof typeof DEVICE_STATUSES] || device.status || '未知'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="厂商">{device.manufacturer || '-'}</Descriptions.Item>
        <Descriptions.Item label="型号">{device.model || '-'}</Descriptions.Item>
        <Descriptions.Item label="备注">{device.remark || '-'}</Descriptions.Item>
      </Descriptions>
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-slate-800 border border-slate-700 rounded p-2">
          <div className="text-xs text-gray-400">CPU负载</div>
          <div className="text-white text-sm">{metrics.cpu.toFixed(0)}%</div>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded p-2">
          <div className="text-xs text-gray-400">温度</div>
          <div className="text-white text-sm">{metrics.temp.toFixed(1)}℃</div>
        </div>
        <div className="bg-slate-800 border border-slate-700 rounded p-2">
          <div className="text-xs text-gray-400">网络吞吐</div>
          <div className="text-white text-sm">{metrics.net.toFixed(0)} Mb/s</div>
        </div>
      </div>
      <div>
        <div className="text-sm text-gray-400 font-bold mb-1">历史故障记录</div>
        <div className="space-y-1 max-h-28 overflow-auto pb-4">
          {faults.slice(0, 5).map(f => (
            <div key={f.id} className="text-xs text-gray-300 flex items-center justify-between">
              <span className="truncate">{f.message}</span>
              <span className="text-gray-500">{dayjs(f.created_at).format('MM-DD HH:mm')}</span>
            </div>
          ))}
          {faults.length === 0 && <div className="text-xs text-gray-500">暂无记录</div>}
        </div>
      </div>
    </div>
  )
}
