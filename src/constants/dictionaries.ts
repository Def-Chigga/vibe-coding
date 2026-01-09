export const DEVICE_TYPES = {
  server: '服务器',
  switch: '交换机',
  router: '路由器',
  firewall: '防火墙',
} as const

export const DEVICE_STATUSES = {
  normal: '正常',
  warning: '警告',
  error: '故障',
} as const

export const ENTITY_TYPES = {
  station: '场站',
  room: '机房',
  cabinet: '机柜',
  device: '设备',
} as const

export type DeviceType = keyof typeof DEVICE_TYPES
export type DeviceStatus = keyof typeof DEVICE_STATUSES
