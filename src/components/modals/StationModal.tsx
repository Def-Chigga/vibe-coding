import { Modal, Form, Input, InputNumber, message } from 'antd'
import { useEffect } from 'react'
import { api } from '../../services/api'
import { Database } from '../../types/database.types'

type Station = Database['public']['Tables']['stations']['Row']

interface StationModalProps {
  open: boolean
  mode: 'create' | 'edit'
  initialValues?: Station | null
  onCancel: () => void
  onSuccess: () => void
}

export const StationModal = ({ open, mode, initialValues, onCancel, onSuccess }: StationModalProps) => {
  const [form] = Form.useForm()

  useEffect(() => {
    if (open) {
      if (mode === 'edit' && initialValues) {
        form.setFieldsValue(initialValues)
      } else {
        form.resetFields()
      }
    }
  }, [open, mode, initialValues, form])

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()

      if (mode === 'create') {
        await api.createStation(values)
        message.success('场站创建成功')
      } else if (initialValues) {
        await api.updateStation(initialValues.id, values)
        message.success('场站更新成功')
      }
      onSuccess()
    } catch (error) {
      console.error(error)
      // message.error('操作失败') // Let validateFields handle required errors
    }
  }

  return (
    <Modal
      title={mode === 'create' ? '新增场站' : '编辑场站'}
      open={open}
      onOk={handleSubmit}
      onCancel={onCancel}
      styles={{ body: { maxHeight: '60vh', overflowY: 'auto' } }}
      destroyOnHidden
      okText="确定"
      cancelText="取消"
    >
      <Form form={form} layout="vertical">
        <Form.Item name="code" label="场站编号" rules={[{ required: true, message: '请输入场站编号' }]}>
          <Input placeholder="请输入唯一编号" disabled={mode === 'edit'} />
        </Form.Item>
        <Form.Item name="name" label="场站名称" rules={[{ required: true, message: '请输入场站名称' }]}>
          <Input placeholder="请输入名称" />
        </Form.Item>
        <Form.Item name="sort_order" label="排序" initialValue={0}>
          <InputNumber className="w-full" placeholder="请输入排序号" />
        </Form.Item>
        <Form.Item name="manager" label="负责人">
          <Input placeholder="请输入负责人姓名" />
        </Form.Item>
        <Form.Item name="phone" label="联系电话">
          <Input placeholder="请输入联系电话" maxLength={11}  />
        </Form.Item>
        <Form.Item name="remark" label="备注">
          <Input.TextArea placeholder="请输入备注信息" />
        </Form.Item>
      </Form>
    </Modal>
  )
}
