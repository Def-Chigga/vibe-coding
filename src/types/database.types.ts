export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      stations: {
        Row: {
          id: string
          code: string
          name: string
          manager: string | null
          phone: string | null
          remark: string | null
          created_at: string
          sort_order: number
        }
        Insert: {
          id?: string
          code: string
          name: string
          manager?: string | null
          phone?: string | null
          remark?: string | null
          created_at?: string
          sort_order?: number
        }
        Update: {
          id?: string
          code?: string
          name?: string
          manager?: string | null
          phone?: string | null
          remark?: string | null
          created_at?: string
          sort_order?: number
        }
      }
      rooms: {
        Row: {
          id: string
          station_id: string | null
          code: string
          name: string
          length: number
          width: number
          capacity: number | null
          usage_type: string | null
          remark: string | null
          usage_date: string | null
          created_at: string
          sort_order: number
        }
        Insert: {
          id?: string
          station_id?: string | null
          code: string
          name: string
          length?: number
          width?: number
          capacity?: number | null
          usage_type?: string | null
          remark?: string | null
          usage_date?: string | null
          created_at?: string
          sort_order?: number
        }
        Update: {
          id?: string
          station_id?: string | null
          code?: string
          name?: string
          length?: number
          width?: number
          capacity?: number | null
          usage_type?: string | null
          remark?: string | null
          usage_date?: string | null
          created_at?: string
          sort_order?: number
        }
      }
      cabinets: {
        Row: {
          id: string
          room_id: string | null
          code: string
          name: string
          u_height: number
          position_x: number
          position_y: number
          manufacturer: string | null
          model: string | null
          remark: string | null
          usage_date: string | null
          usage_type: 'server' | 'network' | 'storage' | 'general' | null
          created_at: string
          sort_order: number
        }
        Insert: {
          id?: string
          room_id?: string | null
          code: string
          name: string
          u_height?: number
          position_x?: number
          position_y?: number
          manufacturer?: string | null
          model?: string | null
          remark?: string | null
          usage_date?: string | null
          usage_type?: 'server' | 'network' | 'storage' | 'general' | null
          created_at?: string
          sort_order?: number
        }
        Update: {
          id?: string
          room_id?: string | null
          code?: string
          name?: string
          u_height?: number
          position_x?: number
          position_y?: number
          manufacturer?: string | null
          model?: string | null
          remark?: string | null
          usage_date?: string | null
          usage_type?: 'server' | 'network' | 'storage' | 'general' | null
          created_at?: string
          sort_order?: number
        }
      }
      devices: {
        Row: {
          id: string
          cabinet_id: string | null
          code: string
          name: string
          type: string
          u_start: number
          u_end: number
          status: string | null
          manufacturer: string | null
          model: string | null
          remark: string | null
          user: string | null
          created_at: string
          sort_order: number
        }
        Insert: {
          id?: string
          cabinet_id?: string | null
          code: string
          name: string
          type: string
          u_start: number
          u_end: number
          status?: string | null
          manufacturer?: string | null
          model?: string | null
          remark?: string | null
          user?: string | null
          created_at?: string
          sort_order?: number
        }
        Update: {
          id?: string
          cabinet_id?: string | null
          code?: string
          name?: string
          type?: string
          u_start?: number
          u_end?: number
          status?: string | null
          manufacturer?: string | null
          model?: string | null
          remark?: string | null
          user?: string | null
          created_at?: string
          sort_order?: number
        }
      }
      alarms: {
        Row: {
          id: string
          device_id: string | null
          level: string
          message: string
          status: string | null
          remark: string | null
          created_at: string
        }
        Insert: {
          id?: string
          device_id?: string | null
          level: string
          message: string
          status?: string | null
          remark?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          device_id?: string | null
          level?: string
          message?: string
          status?: string | null
          remark?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}
