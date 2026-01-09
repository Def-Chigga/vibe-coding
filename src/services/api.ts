import { supabase } from './supabase'
import { Database } from '../types/database.types'

type Station = Database['public']['Tables']['stations']['Row']
type Room = Database['public']['Tables']['rooms']['Row']
type Cabinet = Database['public']['Tables']['cabinets']['Row']
type Device = Database['public']['Tables']['devices']['Row']
type Alarm = Database['public']['Tables']['alarms']['Row']

type TableInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
type TableUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']

let getFullTreePromise: Promise<any> | null = null;

// Timeout Helper
const withTimeout = <T>(promise: PromiseLike<T>, timeoutMs: number = 30000): Promise<T> => {
    return Promise.race([
        promise as Promise<T>,
        new Promise<T>((_, reject) => 
            setTimeout(() => reject(new Error(`Operation timed out after ${timeoutMs}ms`)), timeoutMs)
        )
    ])
}

export const api = {
  // Fetch Full Tree for Cache
  getFullTree: async () => {
    if (getFullTreePromise) return getFullTreePromise;

    getFullTreePromise = (async () => {
        try {
            const [stationsRes, roomsRes, cabinetsRes, devicesRes] = await Promise.all([
                supabase.from('stations').select('*').order('sort_order', { ascending: true }),
                supabase.from('rooms').select('*').order('sort_order', { ascending: true }),
                supabase.from('cabinets').select('*').order('sort_order', { ascending: true }),
                supabase.from('devices').select('*').order('sort_order', { ascending: true }).order('u_start', { ascending: false })
            ])

            if (stationsRes.error) throw stationsRes.error
            if (roomsRes.error) throw roomsRes.error
            if (cabinetsRes.error) throw cabinetsRes.error
            if (devicesRes.error) throw devicesRes.error

            return { 
                stations: stationsRes.data, 
                rooms: roomsRes.data, 
                cabinets: cabinetsRes.data, 
                devices: devicesRes.data 
            }
        } finally {
            getFullTreePromise = null
        }
    })();

    return getFullTreePromise;
  },

  // Stations
  getStations: async () => {
    const { data, error } = await supabase
      .from('stations')
      .select('*')
      .order('sort_order', { ascending: true })
      
    if (error) throw error
    return data as Station[]
  },
  createStation: async (station: TableInsert<'stations'>) => {
    const { data, error } = await withTimeout(supabase.from('stations').insert(station as any).select().single())
    if (error) throw error
    return data as Station
  },
  updateStation: async (id: string, station: TableUpdate<'stations'>) => {
    const { data, error } = await withTimeout<any>((supabase.from('stations') as any).update(station).eq('id', id).select().single())
    if (error) throw error
    return data as Station
  },
  deleteStation: async (id: string) => {
    const { error } = await withTimeout(supabase.from('stations').delete().eq('id', id))
    if (error) throw error
  },

  // Rooms
  getRoomById: async (id: string) => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data as Room
  },
  getRooms: async (stationId: string) => {
    const { data, error } = await supabase
      .from('rooms')
      .select('*')
      .eq('station_id', stationId)
      .order('sort_order', { ascending: true })
      
    if (error) throw error
    return data as Room[]
  },
  createRoom: async (room: TableInsert<'rooms'>) => {
    const { data, error } = await withTimeout(supabase.from('rooms').insert(room as any).select().single())
    if (error) throw error
    return data as Room
  },
  updateRoom: async (id: string, room: TableUpdate<'rooms'>) => {
    const { data, error } = await withTimeout<any>((supabase.from('rooms') as any).update(room).eq('id', id).select().single())
    if (error) throw error
    return data as Room
  },
  deleteRoom: async (id: string) => {
    const { error } = await withTimeout(supabase.from('rooms').delete().eq('id', id))
    if (error) throw error
  },

  // Cabinets
  getCabinetById: async (id: string) => {
    const { data, error } = await supabase
      .from('cabinets')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data as Cabinet
  },
  getCabinets: async (roomId: string) => {
    const { data, error } = await supabase
      .from('cabinets')
      .select('*')
      .eq('room_id', roomId)
      .order('sort_order', { ascending: true })
      
    if (error) throw error
    return data as Cabinet[]
  },
  getCabinetsWithDevices: async (roomId: string) => {
    const { data, error } = await supabase
      .from('cabinets')
      .select('*, devices(*)')
      .eq('room_id', roomId)
      .order('sort_order', { ascending: true })
      
    if (error) throw error
    return data as (Cabinet & { devices: Device[] })[]
  },
  createCabinet: async (cabinet: TableInsert<'cabinets'>) => {
    const { data, error } = await withTimeout(supabase.from('cabinets').insert(cabinet as any).select().single())
    if (error) throw error
    return data as Cabinet
  },
  updateCabinet: async (id: string, cabinet: TableUpdate<'cabinets'>) => {
    const { data, error } = await withTimeout<any>((supabase.from('cabinets') as any).update(cabinet).eq('id', id).select().single())
    if (error) throw error
    return data as Cabinet
  },
  deleteCabinet: async (id: string) => {
    const { error } = await withTimeout(supabase.from('cabinets').delete().eq('id', id))
    if (error) throw error
  },

  // Devices
  getDeviceById: async (id: string) => {
    const { data, error } = await supabase
      .from('devices')
      .select('*')
      .eq('id', id)
      .single()
    if (error) throw error
    return data as Device
  },
  getDevices: async (cabinetId: string) => {
    const { data, error } = await supabase
      .from('devices')
      .select('*')
      .eq('cabinet_id', cabinetId)
      .order('sort_order', { ascending: true })
      
    if (error) throw error
    return data as Device[]
  },
  getAllDevices: async () => {
    const { data, error } = await supabase
      .from('devices')
      .select('*')
    if (error) throw error
    return data as Device[]
  },
  getAllDeviceIds: async () => {
    const { data, error } = await supabase
      .from('devices')
      .select('id')
    if (error) throw error
    return (data as any[]).map(d => d.id)
  },
  createDevice: async (device: TableInsert<'devices'>) => {
    const { data, error } = await withTimeout(supabase.from('devices').insert(device as any).select().single())
    if (error) throw error
    return data as Device
  },
  updateDevice: async (id: string, device: TableUpdate<'devices'>) => {
    const { data, error } = await withTimeout<any>((supabase.from('devices') as any).update(device).eq('id', id).select().single())
    if (error) throw error
    return data as Device
  },
  deleteDevice: async (id: string) => {
    const { error } = await withTimeout(supabase.from('devices').delete().eq('id', id))
    if (error) throw error
  },

  // Alarms
  getAlarms: async () => {
    const { data, error } = await supabase
      .from('alarms')
      .select('*')
      .eq('status', 'active')
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as Alarm[]
  },
  getAlarmsByDevice: async (deviceId: string) => {
    const { data, error } = await supabase
      .from('alarms')
      .select('*')
      .eq('device_id', deviceId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data as Alarm[]
  },
  getAlarmsHistory: async (params?: { from?: string; to?: string; level?: string; deviceName?: string }) => {
    let deviceIds: string[] | null = null
    if (params?.deviceName) {
      const { data } = await supabase.from('devices').select('id').ilike('name', `%${params.deviceName}%`)
      if (data) deviceIds = (data as { id: string }[]).map(d => d.id)
    }

    let query = supabase.from('alarms').select('*').order('created_at', { ascending: false })
    if (params?.from) query = query.gte('created_at', params.from)
    if (params?.to) query = query.lte('created_at', params.to)
    if (params?.level) query = query.eq('level', params.level)
    if (deviceIds !== null) {
      if (deviceIds.length === 0) return []
      query = query.in('device_id', deviceIds)
    }
    const { data, error } = await query
    if (error) throw error
    return data as Alarm[]
  },
  createAlarm: async (alarm: TableInsert<'alarms'>) => {
    const { data, error } = await withTimeout(supabase.from('alarms').insert(alarm as any).select().single())
    if (error) throw error
    return data as Alarm
  },
  updateAlarm: async (id: string, alarm: TableUpdate<'alarms'>) => {
    const { data, error } = await withTimeout<any>((supabase.from('alarms') as any).update(alarm).eq('id', id).select().single())
    if (error) throw error
    return data as Alarm
  }
}
