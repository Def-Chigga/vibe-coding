 
import { Modal, Form, Input, InputNumber, message, Select, TreeSelect } from 'antd'
import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { Database } from '../../types/database.types'
import { DEVICE_TYPES } from '../../constants/dictionaries'

type Device = Database['public']['Tables']['devices']['Row']

interface DeviceModalProps {
  open: boolean
  mode: 'create' | 'edit'
  initialValues?: Device | null
  cabinetId?: string
  onCancel: () => void
  onSuccess: (data?: Device) => void
}

export const DeviceModal = ({ open, mode, initialValues, cabinetId, onCancel, onSuccess }: DeviceModalProps) => {
  const [form] = Form.useForm()
  const [treeData, setTreeData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchTree = async () => {
        try {
            const { stations, rooms, cabinets } = await api.getFullTree()
            const tree = stations.map((s: any) => ({
                title: s.name,
                value: `station-${s.id}`,
                key: `station-${s.id}`,
                selectable: false,
                children: rooms.filter((r: any) => r.station_id === s.id).map((r: any) => ({
                    title: r.name,
                    value: `room-${r.id}`,
                    key: `room-${r.id}`,
                    selectable: false,
                    children: cabinets.filter((c: any) => c.room_id === r.id).map((c: any) => ({
                        title: c.name,
                        value: c.id,
                        key: c.id
                    }))
                }))
            }))
            setTreeData(tree)
        } catch (e) {
            console.error(e)
        }
    }
    if (open) {
        fetchTree()
    }
  }, [open])

  
  const [cabinetUHeight, setCabinetUHeight] = useState<number>(0)
  const loadCabinetHeight = async (cabinetId) => {
    const cabinet = await api.getCabinetById(cabinetId)
    setCabinetUHeight(cabinet.u_height)
  }
  useEffect(() => {
    if (cabinetId) {
      loadCabinetHeight(cabinetId)
    }
  }, [cabinetId])

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialValues) {
        // Transform data for form
        const formData = {
          ...initialValues,
          status: initialValues.status || 'normal'
        }
        form.setFieldsValue(formData)
        if(initialValues.cabinet_id) {
          loadCabinetHeight(initialValues.cabinet_id)
        }
      } else {
        form.resetFields()
        if (cabinetId) {
          form.setFieldValue('cabinet_id', cabinetId)
        }
        form.setFieldValue('status', 'normal')
      }
    }
  }, [open, mode, initialValues, cabinetId, form])

  const handleSubmit = async () => {
    try {
      setLoading(true)
      const values = await form.validateFields()
      
      // Transform form data to API data
      const apiValues = {
          ...values,
          u_end: values.u_end
      }
      // 检查同机柜U位冲突
      const cabinetId = values.cabinet_id
      const uStart = values.u_start
      const uEnd = values.u_end
      const existingDevices = await api.getDevices(cabinetId)
      const conflict = existingDevices.some((d: Device) => {
        if (mode === 'edit' && initialValues && d.id === initialValues.id) return false
        const start = d.u_start
        const end = d.u_end
        return (uStart >= start && uStart <= end) || (uEnd >= start && uEnd <= end)
      })
      if (conflict) {
        message.error('该机柜指定U位已被占用')
        setLoading(false)
        return
      }

      let result: Device | undefined

      if (mode === 'create') {
        result = await api.createDevice(apiValues)
        message.success('设备创建成功')
      } else if (initialValues) {
        result = await api.updateDevice(initialValues.id, apiValues)
        message.success('设备更新成功')
      }
      onSuccess(result)
    } catch (error) {
      console.error(error)
      // message.error('操作失败') // Optional: add error feedback
    } finally {
        setLoading(false)
    }
  }

  return (
    <Modal
      title={mode === 'create' ? '新增设备' : '编辑设备'}
      open={open}
      onOk={handleSubmit}
      onCancel={onCancel}
      styles={{ body: { maxHeight: '60vh', overflowY: 'auto' } }}
      destroyOnHidden
      confirmLoading={loading}
      okText="确定"
      cancelText="取消"
    >
      <Form form={form} layout="vertical">
        <Form.Item name="cabinet_id" label="归属机柜" rules={[{ required: true, message: '请选择归属机柜' }]}>
            <TreeSelect
                treeData={treeData}
                placeholder="请选择归属机柜"
                treeDefaultExpandAll
            />
        </Form.Item>
        <div className="grid grid-cols-2 gap-4">
            <Form.Item name="code" label="设备编号" rules={[{ required: true }]}>
              <Input placeholder="请输入设备编号" disabled={mode === 'edit'} />
            </Form.Item>
            <Form.Item name="name" label="设备名称" rules={[{ required: true }]}>
              <Input placeholder="请输入设备名称" />
            </Form.Item>
        </div>
        
        <div className="grid grid-cols-2 gap-4">
            <Form.Item name="type" label="设备类型" rules={[{ required: true }]}>
              <Select placeholder="请选择设备类型">
                {Object.entries(DEVICE_TYPES).map(([value, label]) => (
                    <Select.Option key={value} value={value}>{label}</Select.Option>
                ))}
              </Select>
            </Form.Item>
            <Form.Item name="sort_order" label="排序" initialValue={0}>
              <InputNumber className="w-full" placeholder="请输入排序号" />
            </Form.Item>
        </div>
        <div className="flex gap-4">
            <Form.Item name="u_start" label="起始U位" initialValue={1} rules={[{ required: true }]} className="flex-1">
              <InputNumber min={1} max={cabinetUHeight - 1} className="w-full" placeholder="起始U位" />
            </Form.Item>
            <Form.Item 
                name="u_end" 
                label="结束U位" 
                initialValue={2}
                dependencies={['u_start', 'cabinet_id']}
                rules={[
                    { required: true },
                    ({ getFieldValue }) => ({
                        validator(_, value) {
                          const uStart = getFieldValue('u_start');
                          if (!value || !uStart) return Promise.resolve();

                          if(uStart >= value) {
                            return Promise.reject(new Error('结束U位必须大于起始U位'));
                          }
                          
                          if (value >= cabinetUHeight) {
                              return Promise.reject(new Error('结束U位不能超过机柜U位高度'));
                          }
                          
                          const gap = value - uStart;
                          if (gap > 2) {
                            return Promise.reject(new Error('起始U与结束U的间距最大为2'));
                          }
                          return Promise.resolve();
                        },
                    }),
                ]} 
                className="flex-1"
            >
              <InputNumber min={2} max={cabinetUHeight} className="w-full" placeholder="结束U位" />
            </Form.Item>
        </div>
        <Form.Item name="manufacturer" label="厂商">
          <Input placeholder="请输入厂商" />
        </Form.Item>
        <Form.Item name="model" label="型号">
          <Input placeholder="请输入型号" />
        </Form.Item>
        <Form.Item name="user" label="用户">
          <Input placeholder="请输入用户" />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea placeholder="请输入备注" />
        </Form.Item>
      </Form>
    </Modal>
  )
}
