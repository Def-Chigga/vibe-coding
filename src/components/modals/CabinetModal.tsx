 
import { Modal, Form, Input, InputNumber, message, DatePicker, TreeSelect } from 'antd'
import { useEffect, useState } from 'react'
import { api } from '../../services/api'
import { Database } from '../../types/database.types'
import dayjs from 'dayjs'

type Cabinet = Database['public']['Tables']['cabinets']['Row']

interface CabinetModalProps {
  open: boolean
  mode: 'create' | 'edit'
  initialValues?: Cabinet | null
  roomId?: string
  onCancel: () => void
  onSuccess: (data?: Cabinet) => void
}

export const CabinetModal = ({ open, mode, initialValues, roomId, onCancel, onSuccess }: CabinetModalProps) => {
  const [form] = Form.useForm()
  const [treeData, setTreeData] = useState<any[]>([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const fetchTree = async () => {
        try {
            const { stations, rooms } = await api.getFullTree()
            const tree = stations.map((s: any) => ({
                title: s.name,
                value: `station-${s.id}`,
                key: `station-${s.id}`,
                selectable: false,
                children: rooms.filter((r: any) => r.station_id === s.id).map((r: any) => ({
                    title: r.name,
                    value: r.id,
                    key: r.id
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

  const [roomLength, setRoomLength] = useState<number>(0)
  const [roomWidth, setRoomWidth] = useState<number>(0)

  const loadRoomLengthAndWidth = async (roomId: string) => { 
    api.getRoomById(roomId).then((room) => {
      setRoomLength(room.length)
      setRoomWidth(room.width)
    })
  }
  useEffect(() => {
    if (roomId) {
      loadRoomLengthAndWidth(roomId)
    }
  }, [roomId])

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialValues) {
        form.setFieldsValue({
            ...initialValues,
            usage_date: initialValues.usage_date ? dayjs(initialValues.usage_date) : null
        })
        if(initialValues.room_id) {
          loadRoomLengthAndWidth(initialValues.room_id)
        }
      } else {
        form.resetFields()
        if (roomId) {
            form.setFieldValue('room_id', roomId)
        }
      }
    }
  }, [open, mode, initialValues, roomId, form])

  const handleSubmit = async () => {
    try {
      setLoading(true)
      const values = await form.validateFields()
      const formattedValues = {
          ...values,
          usage_date: values.usage_date ? values.usage_date.toISOString() : null
      }

      // 新增/编辑机柜前先检查同机房下坐标是否重复
      const roomId = formattedValues.room_id
      const { position_x, position_y } = formattedValues
      const cabinetsInRoom = await api.getCabinets(roomId)
      const duplicate = cabinetsInRoom.find(
        (c: Cabinet) =>
          c.position_x === position_x &&
          c.position_y === position_y &&
          c.id !== formattedValues.id
      )
      if (duplicate) {
        message.error('该机房内已存在相同坐标的机柜，请调整位置')
        setLoading(false)
        return
      }

      // 新增机柜前先检查是否超过该机房容量
      if (mode === 'create') {
        const roomId = formattedValues.room_id
        const room = await api.getRoomById(roomId)
        const maxCapacity = room.capacity || 0
        if (cabinetsInRoom.length >= maxCapacity) {
          message.error(`该机房容量已满（最大容量：${maxCapacity}个机柜）`)
          setLoading(false)
          return
        }
      }

      // 创建与更新操作
      let result: Cabinet | undefined
      if (mode === 'create') {
        result = await api.createCabinet(formattedValues)
        message.success('机柜创建成功')
      } else if (initialValues) {
        result = await api.updateCabinet(initialValues.id, formattedValues)
        message.success('机柜更新成功')
      }
      onSuccess(result)
    } catch (error) {
      console.error(error)
    } finally {
        setLoading(false)
    }
  }

  return (
    <Modal
      title={mode === 'create' ? '新增机柜' : '编辑机柜'}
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
        <Form.Item name="room_id" label="归属机房" rules={[{ required: true, message: '请选择归属机房' }]}>
            <TreeSelect
                treeData={treeData}
                placeholder="请选择归属机房"
                treeDefaultExpandAll
            />
        </Form.Item>
        <Form.Item name="code" label="机柜编号" rules={[{ required: true }]}>
          <Input placeholder="请输入机柜编号" disabled={mode === 'edit'} />
        </Form.Item>
        <Form.Item name="name" label="机柜名称" rules={[{ required: true }]}>
          <Input placeholder="请输入机柜名称" />
        </Form.Item>
        <Form.Item name="sort_order" label="排序" initialValue={0}>
          <InputNumber className="w-full" placeholder="请输入排序号" />
        </Form.Item>
        <Form.Item name="u_height" label="U位高度" initialValue={42} rules={[{ required: true }]}>
          <InputNumber min={1} max={60} className="w-full" placeholder="请输入U位高度" />
        </Form.Item>
        <div className="flex gap-4">
            <Form.Item name="position_x" label="X坐标(米)" rules={[{ required: true }]} className="flex-1">
              <InputNumber className="w-full" placeholder="请输入X坐标" min={2} max={roomLength - 2} precision={0} />
            </Form.Item>
            <Form.Item name="position_y" label="Y坐标(米)" rules={[{ required: true }]} className="flex-1">
              <InputNumber className="w-full" placeholder="请输入Y坐标" min={2} max={roomWidth - 2} precision={0} />
            </Form.Item>
        </div>
        <Form.Item name="usage_type" label="用途">
          <Input placeholder="请输入用途" />
        </Form.Item>
        <Form.Item name="usage_date" label="投用日期">
          <DatePicker className="w-full" showTime />
        </Form.Item>
        <Form.Item name="manufacturer" label="生产厂家">
          <Input placeholder="请输入生产厂家" />
        </Form.Item>
        <Form.Item name="model" label="型号">
          <Input placeholder="请输入型号" />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea placeholder="请输入备注" />
        </Form.Item>
      </Form>
    </Modal>
  )
}
