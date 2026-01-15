import { Modal, Form, Input, InputNumber, message, TreeSelect, DatePicker } from 'antd'
import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { Database } from '../../types/database.types'
import dayjs from 'dayjs'

type Room = Database['public']['Tables']['rooms']['Row']
type Station = Database['public']['Tables']['stations']['Row']

interface RoomModalProps {
  open: boolean
  mode: 'create' | 'edit'
  initialValues?: Room | null
  stationId?: string
  onCancel: () => void
  onSuccess: () => void
}

export const RoomModal = ({ open, mode, initialValues, stationId, onCancel, onSuccess }: RoomModalProps) => {
  const [form] = Form.useForm()
  const [stations, setStations] = useState<Station[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchStations = async () => {
        try {
            const data = await api.getStations()
            setStations(data)
        } catch (e) {
            console.error(e)
        }
    }
    if (open) {
        fetchStations()
    }
  }, [open])

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialValues) {
        form.setFieldsValue({
            ...initialValues,
            usage_date: initialValues.usage_date ? dayjs(initialValues.usage_date) : null
        })
      } else {
        form.resetFields()
        if (stationId) {
            form.setFieldValue('station_id', stationId)
        }
      }
    }
  }, [open, mode, initialValues, stationId, form])

  const handleSubmit = async () => {
    try {
      setLoading(true)
      const values = await form.validateFields()
      const formattedValues = {
          ...values,
          usage_date: values.usage_date ? values.usage_date.toISOString() : null
      }

      if (mode === 'create') {
        await api.createRoom(formattedValues)
        message.success('机房创建成功')
      } else if (initialValues) {
        await api.updateRoom(initialValues.id, formattedValues)
        message.success('机房更新成功')
      }
      onSuccess()
    } catch (error) {
      console.error(error)
    } finally {
        setLoading(false)
    }
  }

  return (
    <Modal
      title={mode === 'create' ? '新增机房' : '编辑机房'}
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
        <Form.Item name="station_id" label="归属场站" rules={[{ required: true, message: '请选择归属场站' }]}>
            <TreeSelect
                treeData={stations.map(s => ({ title: s.name, value: s.id, key: s.id }))}
                placeholder="请选择归属场站"
                treeDefaultExpandAll
            />
        </Form.Item>
        <Form.Item name="code" label="机房编号" rules={[{ required: true }]}>
          <Input placeholder="请输入机房编号" disabled={mode === 'edit'} />
        </Form.Item>
        <Form.Item name="name" label="机房名称" rules={[{ required: true }]}>
          <Input placeholder="请输入机房名称" />
        </Form.Item>
        <Form.Item name="sort_order" label="排序" initialValue={0}>
          <InputNumber className="w-full" placeholder="请输入排序号" />
        </Form.Item>
        <div className="flex gap-4">
            <Form.Item name="length" label="长度(米)" rules={[{ required: true }]} className="flex-1" initialValue={12}>
              <InputNumber min={1} className="w-full" placeholder="请输入长度" />
            </Form.Item>
            <Form.Item name="width" label="宽度(米)" rules={[{ required: true }]} className="flex-1" initialValue={8}>
              <InputNumber min={1} className="w-full" placeholder="请输入宽度" />
            </Form.Item>
        </div>
        <Form.Item name="capacity" label="机房容量(机柜数量)" rules={[{ required: true }]} initialValue={6}>
          <InputNumber min={1} max={99} className="w-full" placeholder="请输入机房容量" />
        </Form.Item>
        <Form.Item name="usage_type" label="用途">
          <Input placeholder="请输入用途" />
        </Form.Item>
        <Form.Item name="usage_date" label="投用日期">
          <DatePicker className="w-full" showTime />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea placeholder="请输入备注" />
        </Form.Item>
      </Form>
    </Modal>
  )
}
