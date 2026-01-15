import { Tag, Button, Modal, Table, Tooltip, DatePicker, Select, Space, message, Input } from 'antd'
import { useEffect, useState, useCallback, useMemo } from 'react'
import { api } from '../../services/api'
import { Database } from '../../types/database.types'
import { WarningOutlined, CloseCircleOutlined, InfoCircleOutlined, HistoryOutlined, ReloadOutlined, ThunderboltOutlined, ExclamationCircleOutlined, DownloadOutlined } from '@ant-design/icons'
import { supabase } from '../../services/supabase'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setSelectedAsset, setCurrentRoom, setSimulation, setActiveAlarms } from '../../store/slices/appSlice'

type Alarm = Database['public']['Tables']['alarms']['Row']

export const AlarmPanel = () => {
  const activeAlarms = useAppSelector(state => state.app.activeAlarms)
  const openHistoryTrigger = useAppSelector(state => state.app.openHistoryTrigger)
  const [historyAlarms, setHistoryAlarms] = useState<Alarm[]>([])
  const [deviceMap, setDeviceMap] = useState<Record<string, string>>({})
  const [historyOpen, setHistoryOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [simulating, setSimulating] = useState(false)
  const [historyFilters, setHistoryFilters] = useState<{ range?: [string, string]; level?: string; deviceName?: string }>({})
  const dispatch = useAppDispatch()

  const fetchAlarms = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.getAlarms()
      // Sync active alarms to Redux for 3D scene effects and UI
      dispatch(setActiveAlarms(data.filter(a => a.status === 'active')))
    } catch (error) {
      console.error('Failed to fetch alarms', error)
    } finally {
      setLoading(false)
    }
  }, [dispatch])

  useEffect(() => {
    fetchAlarms()
  }, [fetchAlarms])

  useEffect(() => {
    const channel = supabase
      .channel('alarms-realtime')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'alarms' }, payload => {
        const newAlarm = payload.new as Alarm
        message.warning(`新告警: ${newAlarm.message}`)
        fetchAlarms()
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'alarms' }, () => {
        fetchAlarms()
      })
      .subscribe()
    return () => {
      supabase.removeChannel(channel)
    }
  }, [fetchAlarms])

  useEffect(() => {
    const timer = setInterval(fetchAlarms, 45000)
    return () => clearInterval(timer)
  }, [fetchAlarms])

  useEffect(() => {
    if (openHistoryTrigger > 0) {
      setHistoryOpen(true)
    }
  }, [openHistoryTrigger])

  useEffect(() => {
    if (historyOpen) {
      Promise.all([
        api.getAlarmsHistory({}),
        api.getAllDevices()
      ]).then(([alarms, devices]) => {
        setHistoryAlarms(alarms)
        const map: Record<string, string> = {}
        devices.forEach(d => map[d.id] = d.name)
        setDeviceMap(map)
      }).catch(console.error)
    }
  }, [historyOpen])

  const handleSimulateFault = async () => {
    try {
        setSimulating(true)
        const ids = await api.getAllDeviceIds()
        if (ids.length === 0) {
            message.warning('暂无设备可供模拟')
            return
        }
        const randomId = ids[Math.floor(Math.random() * ids.length)]
        const levels = ['critical', 'major', 'minor', 'info']
        const randomLevel = levels[Math.floor(Math.random() * levels.length)]
        const messages = [
            'CPU温度过高',
            '内存使用率超过90%',
            '网络连接丢包',
            '电源电压波动',
            '风扇转速异常',
            '磁盘空间不足',
            '端口流量拥塞'
        ]
        const randomMessage = messages[Math.floor(Math.random() * messages.length)]
        
        await api.createAlarm({
            device_id: randomId,
            level: randomLevel,
            message: `[模拟] ${randomMessage}`,
            status: 'active'
        })
        message.success('已生成模拟告警')
        await fetchAlarms()
    } catch (e) {
        console.error(e)
        message.error('模拟失败')
    } finally {
        setSimulating(false)
    }
  }

  const handleAcknowledge = (alarm: Alarm) => {
    Modal.confirm({
      title: '确认告警?',
      icon: <ExclamationCircleOutlined />,
      content: '确认后该告警将被标记为已处理',
      okText: '确认',
      cancelText: '取消',
      rootClassName: 'tech-modal',
      onOk: async () => {
        try {
          await api.updateAlarm(alarm.id, { status: 'resolved' })
          message.success('告警已确认')
          dispatch(setSimulation({ active: false, speed: 1, intensity: 1 }))
          fetchAlarms()
        } catch {
          message.error('确认失败')
        }
      }
    })
  }

  const handleAlarmClick = async (alarm: Alarm) => {
    if (alarm.device_id) {
        try {
          const device = await api.getDeviceById(alarm.device_id)
          if (device.cabinet_id) {
            const cabinet = await api.getCabinetById(device.cabinet_id)
            if (cabinet.room_id) {
              const room = await api.getRoomById(cabinet.room_id)
              dispatch(setCurrentRoom(room))
            }
          }
          dispatch(setSelectedAsset({ type: 'device', data: device } as any))
          
          // Auto-enable simulation effect for the alarmed device
          dispatch(setSimulation({ active: true, speed: 1, intensity: 0.8 }))
        } catch (e) {
          console.error(e)
        }
    }
  }

  const getIcon = (level: string) => {
    const key = normalizeLevel(level)
    if (key === 'critical') return <CloseCircleOutlined className="text-red-500" />
    if (key === 'major') return <WarningOutlined className="text-orange-500" />
    if (key === 'minor') return <WarningOutlined className="text-yellow-500" />
    return <InfoCircleOutlined className="text-blue-500" />
  }

  const getColor = (level: string) => {
    const key = normalizeLevel(level)
    if (key === 'critical') return 'red'
    if (key === 'major') return 'orange'
    if (key === 'minor') return 'gold'
    return 'blue'
  }

  const getLabel = (level: string) => {
    const key = normalizeLevel(level)
    if (key === 'critical') return '紧急'
    if (key === 'major') return '重要'
    if (key === 'minor') return '一般'
    return '提示'
  }

  const getStatusLabel = (status: string) => {
    const s = (status || '').toLowerCase()
    if (s === 'active') return '进行中'
    if (s === 'resolved') return '已处理'
    return status
  }

  const normalizeLevel = (level: string) => {
    const l = level.toLowerCase()
    if (['紧急', 'critical'].includes(l)) return 'critical'
    if (['重要', 'major'].includes(l)) return 'major'
    if (['一般', 'minor'].includes(l)) return 'minor'
    return 'info'
  }

  const activeStats = useMemo(() => {
    const counts: Record<string, number> = { critical: 0, major: 0, minor: 0, info: 0 }
    activeAlarms.forEach(a => { counts[normalizeLevel(a.level)]++ })
    return counts
  }, [activeAlarms])

  const historyStats = useMemo(() => {
    const counts: Record<string, number> = { critical: 0, major: 0, minor: 0, info: 0 }
    historyAlarms.forEach(a => { counts[normalizeLevel(a.level)]++ })
    return counts
  }, [historyAlarms])

  const handleExport = () => {
    if (historyAlarms.length === 0) {
      message.warning('暂无数据可导出');
      return;
    }

    const headers = ['序号', '告警设备', '等级', '内容', '状态', '时间'];
    const csvContent = [
      headers.join(','),
      ...historyAlarms.map((item, index) => {
        const deviceName = deviceMap[item.device_id] || item.device_id || '-';
        const level = getLabel(item.level);
        const status = getStatusLabel(item.status);
        const time = new Date(item.created_at).toLocaleString();
        // Escape quotes and wrap in quotes to handle commas in content
        const message = `"${item.message.replace(/"/g, '""')}"`;
        
        return [index + 1, deviceName, level, message, status, time].join(',');
      })
    ].join('\n');

    const blob = new Blob([new Uint8Array([0xEF, 0xBB, 0xBF]), csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    if (link.download !== undefined) {
      const url = URL.createObjectURL(blob);
      link.setAttribute('href', url);
      link.setAttribute('download', `告警记录_${new Date().toISOString().split('T')[0]}.xlsx`);
      link.style.visibility = 'hidden';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const columns = [
    { title: '序号', key: 'index', render: (_: any, __: any, index: number) => index + 1, width: 60 },
    { title: '告警设备', dataIndex: 'device_id', render: (id: string) => deviceMap[id] || id || '-' },
    { title: '等级', dataIndex: 'level', render: (l: string) => <Tag color={getColor(l)}>{getLabel(l)}</Tag> },
    { title: '内容', dataIndex: 'message' },
    { title: '状态', dataIndex: 'status', render: (s: string) => getStatusLabel(s) },
    { title: '时间', dataIndex: 'created_at', render: (t: string) => new Date(t).toLocaleString() },
    { 
      title: '操作', 
      key: 'action',
      render: (_, record: Alarm) => (
        record.status === 'active' ? (
          <Button 
            type="link" 
            size="small" 
            onClick={(e) => {
              e.stopPropagation()
              handleAcknowledge(record)
            }}
          >
            确认告警
          </Button>
        ) : null
      )
    },
  ]

  const pieChartStyle = useMemo(() => {
    const total = Object.values(activeStats).reduce((a, b) => a + b, 0)
    if (total === 0) return { background: '#334155' } // slate-700
    
    let current = 0
    const gradients = []
    
    // Order: Critical (Red) -> Major (Orange) -> Minor (Gold) -> Info (Blue)
    const colors = { critical: '#ef4444', major: '#f97316', minor: '#eab308', info: '#3b82f6' }
    
    // Critical
    if (activeStats.critical > 0) {
      const p = (activeStats.critical / total) * 100
      gradients.push(`${colors.critical} ${current}% ${current + p}%`)
      current += p
    }
    // Major
    if (activeStats.major > 0) {
      const p = (activeStats.major / total) * 100
      gradients.push(`${colors.major} ${current}% ${current + p}%`)
      current += p
    }
    // Minor
    if (activeStats.minor > 0) {
      const p = (activeStats.minor / total) * 100
      gradients.push(`${colors.minor} ${current}% ${current + p}%`)
      current += p
    }
    // Info
    if (activeStats.info > 0) {
      const p = (activeStats.info / total) * 100
      gradients.push(`${colors.info} ${current}% ${current + p}%`)
      current += p
    }
    
    return { background: `conic-gradient(${gradients.join(', ')})` }
  }, [activeStats])

  return (
    <>
    <div className="h-full flex flex-col">
      <div className="px-2 py-1.5 border-b border-slate-700 flex justify-between items-center bg-slate-800/30">
        <div className="flex gap-1">
            <Tooltip title="刷新">
                <Button id="guide-alarm-refresh" size="small" type="text" icon={<ReloadOutlined spin={loading} />} onClick={fetchAlarms} className="text-gray-400 hover:text-white" />
            </Tooltip>
            <Tooltip title="模拟故障">
                <Button id="guide-alarm-simulate" size="small" type="text" icon={<ThunderboltOutlined spin={simulating} />} onClick={handleSimulateFault} className="text-gray-400 hover:text-white" />
            </Tooltip>
            <Tooltip title="历史记录">
                <Button id="guide-alarm-history" size="small" type="text" icon={<HistoryOutlined />} onClick={() => setHistoryOpen(true)} className="text-gray-400 hover:text-white" />
            </Tooltip>
        </div>
        <div className="flex items-center gap-3">
          {/* Mini Pie Chart */}
          <div className="w-5 h-5 rounded-full" style={pieChartStyle} />
          
          <div className="flex items-center gap-1">
            <Tag color="red" className="mr-0">{activeStats.critical}</Tag>
            <Tag color="orange" className="mr-0">{activeStats.major}</Tag>
            <Tag color="gold" className="mr-0">{activeStats.minor}</Tag>
            <Tag color="blue" className="mr-0">{activeStats.info}</Tag>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        {activeAlarms.map(item => (
          <div key={item.id} onClick={() => handleAlarmClick(item)} className="p-3 hover:bg-slate-700/50 transition-colors cursor-pointer border-b border-slate-700/50 last:border-0 flex items-start gap-3">
            <div className="mt-0.5">{getIcon(item.level)}</div>
            <div className="flex-1 min-w-0">
              <div className="text-gray-200 text-xs font-medium break-words mb-1">{item.message}
                  <Tag color={getColor(item.level)} className="mr-0 scale-75 origin-right border-0">{getLabel(item.level)}</Tag>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500">
                <span>{new Date(item.created_at).toLocaleTimeString()}</span>
                <div className="flex items-center gap-1">
                  <span
                    className="text-blue-400 hover:text-blue-200 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleAcknowledge(item)
                    }}
                  >
                    确认告警
                  </span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {activeAlarms.length === 0 && (
            <div className="p-8 text-center text-gray-500 text-xs">暂无活动告警</div>
        )}
      </div>
    </div>

    <Modal
        title="历史告警记录" 
        open={historyOpen} 
        onCancel={() => setHistoryOpen(false)} 
        footer={null}
        width={800}
        rootClassName="tech-modal"
    >
        <div className="mb-3">
          <Space wrap>
            <Input 
              placeholder="设备名称"
              style={{ width: 160 }}
              allowClear
              onChange={(e) => setHistoryFilters(prev => ({ ...prev, deviceName: e.target.value }))}
            />
            <Select 
              placeholder="告警等级"
              style={{ width: 160 }}
              allowClear
              options={[
                { value: 'critical', label: '紧急' },
                { value: 'major', label: '重要' },
                { value: 'minor', label: '一般' },
                { value: 'info', label: '提示' },
              ]}
              onChange={(val) => setHistoryFilters(prev => ({ ...prev, level: val }))}
            />
            <DatePicker.RangePicker 
              showTime
              style={{ width: 250 }}
              onChange={(v) => setHistoryFilters(prev => ({ ...prev, range: v ? [v[0]!.toISOString(), v[1]!.toISOString()] : undefined }))}
            />
            <Button 
              type="primary" 
              onClick={async () => {
                const data = await api.getAlarmsHistory({
                  from: historyFilters.range?.[0],
                  to: historyFilters.range?.[1],
                  level: historyFilters.level,
                  deviceName: historyFilters.deviceName,
                })
                setHistoryAlarms(data)
              }}
            >
              查询
            </Button>
            <Button
              icon={<DownloadOutlined />}
              onClick={handleExport}
            >
              导出
            </Button>
          </Space>
        </div>
        <div className="grid grid-cols-4 gap-3 mb-4">
          {[
            { key: 'critical', color: '#ef4444', label: '紧急' },
            { key: 'major', color: '#f59e0b', label: '重要' },
            { key: 'minor', color: '#d97706', label: '一般' },
            { key: 'info', color: '#3b82f6', label: '提示' },
          ].map(item => (
            <div key={item.key} className="bg-slate-800 border border-slate-700 rounded p-2">
              <div className="text-xs text-gray-300 mb-1">{item.label}</div>
              <div className="h-2 bg-slate-700 rounded overflow-hidden">
                <div 
                  style={{ width: `${((historyStats as any)[item.key] || 0) * 10}%`, backgroundColor: item.color }} 
                  className="h-2 transition-all"
                />
              </div>
              <div className="text-xs text-gray-400 mt-1">{(historyStats as any)[item.key] || 0}</div>
            </div>
          ))}
        </div>
        <Table 
          dataSource={historyAlarms} 
          columns={columns} 
          rowKey="id" 
          pagination={{ pageSize: 10, showTotal: (total) => `共 ${total} 条` }} 
          size="small"
          onRow={(record) => ({
            onClick: () => handleAlarmClick(record as Alarm),
          })}
        />
    </Modal>
    </>
  )
}
