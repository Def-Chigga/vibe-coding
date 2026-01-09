import { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { Database } from '../../types/database.types';

type Station = Database['public']['Tables']['stations']['Row'];
type Room = Database['public']['Tables']['rooms']['Row'];
type Cabinet = Database['public']['Tables']['cabinets']['Row'];
type Device = Database['public']['Tables']['devices']['Row'];

export interface AssetStatistics {
  totalAssets: number; // Devices
  totalStations: number;
  totalRooms: number;
  totalCabinets: number;
  totalValue: number; // Mocked
  assetsByType: { name: string; value: number }[];
  valueTrend: { date: string; value: number }[]; // Mocked
  stationLocations: { name: string; lat: number; lng: number; value: number }[]; // Mocked
  // New metrics
  stationsByRegion: { name: string; value: number }[];
  roomsByLevel: { name: string; value: number }[];
  cabinetsByStatus: { name: string; value: number }[];
  devicesByType: { name: string; value: number }[];
  isLoading: boolean;
}

// Mappings for Chinese display
const DEVICE_TYPE_MAP: Record<string, string> = {
  'server': '服务器',
  'switch': '交换机',
  'router': '路由器',
  'firewall': '防火墙',
  'storage': '存储设备',
  'ups': 'UPS电源',
  'sensor': '传感器',
  'pdu': 'PDU',
  'unknown': '未知设备'
};

const CABINET_STATUS_MAP: Record<string, string> = {
  'active': '使用中',
  'available': '可用',
  'full': '已满',
  'reserved': '预留',
  'maintenance': '维护中'
};

// Mock coordinates for demo
const MOCK_COORDINATES = [
  { lat: 39.9042, lng: 116.4074 }, // Beijing
  { lat: 31.2304, lng: 121.4737 }, // Shanghai
  { lat: 22.5431, lng: 114.0579 }, // Shenzhen
  { lat: 30.5728, lng: 104.0668 }, // Chengdu
  { lat: 34.3416, lng: 108.9398 }, // Xi'an
];

const MOCK_REGIONS = ['华北区域', '华东区域', '华南区域', '西部区域', '中部区域'];
const MOCK_LEVELS = ['A级机房', 'B级机房', 'C级机房'];

export const useAssetData = (shouldFetch: boolean = true) => {
  const [data, setData] = useState<AssetStatistics>({
    totalAssets: 0,
    totalStations: 0,
    totalRooms: 0,
    totalCabinets: 0,
    totalValue: 0,
    assetsByType: [],
    valueTrend: [],
    stationLocations: [],
    stationsByRegion: [],
    roomsByLevel: [],
    cabinetsByStatus: [],
    devicesByType: [],
    isLoading: true,
  });

  const fetchData = async () => {
    try {
      const res = await api.getFullTree();
      const stations = (res.stations || []) as unknown as Station[];
      const rooms = (res.rooms || []) as unknown as Room[];
      const cabinets = (res.cabinets || []) as unknown as Cabinet[];
      const devices = (res.devices || []) as unknown as Device[];

      // 1. Total Counts
      const totalAssets = devices.length;
      const totalStations = stations.length;
      const totalRooms = rooms.length;
      const totalCabinets = cabinets.length;

      // 2. Assets by Type (with Chinese mapping)
      const typeMap = new Map<string, number>();
      devices.forEach((d) => {
        const typeKey = (d.type || 'unknown').toLowerCase();
        const typeName = DEVICE_TYPE_MAP[typeKey] || typeKey;
        typeMap.set(typeName, (typeMap.get(typeName) || 0) + 1);
      });
      const assetsByType = Array.from(typeMap.entries()).map(([name, value]) => ({
        name,
        value,
      }));

      // 3. Mock Value Trend (Last 12 months)
      const valueTrend = Array.from({ length: 12 }).map((_, i) => {
        const date = new Date();
        date.setMonth(date.getMonth() - (11 - i));
        return {
          date: date.toISOString().slice(0, 7), // YYYY-MM
          value: Math.floor(Math.random() * 1000000) + 5000000, // Random value 5M - 6M
        };
      });

      // 4. Mock Station Locations & Value
      const stationLocations = stations.map((s, index) => ({
        name: s.name,
        lat: MOCK_COORDINATES[index % MOCK_COORDINATES.length].lat + (Math.random() - 0.5) * 5,
        lng: MOCK_COORDINATES[index % MOCK_COORDINATES.length].lng + (Math.random() - 0.5) * 5,
        value: Math.floor(Math.random() * 100),
      }));

      // 5. Total Value (Mock based on device count)
      const totalValue = totalAssets * 15000 + Math.floor(Math.random() * 100000);

      // 6. Stations by Region (Mocked)
      const regionMap = new Map<string, number>();
      stations.forEach((_, index) => {
          const region = MOCK_REGIONS[index % MOCK_REGIONS.length];
          regionMap.set(region, (regionMap.get(region) || 0) + 1);
      });
      const stationsByRegion = Array.from(regionMap.entries()).map(([name, value]) => ({ name, value }));

      // 7. Rooms by Level (Mocked)
      const levelMap = new Map<string, number>();
      rooms.forEach((_, index) => {
          const level = MOCK_LEVELS[index % MOCK_LEVELS.length];
          levelMap.set(level, (levelMap.get(level) || 0) + 1);
      });
      const roomsByLevel = Array.from(levelMap.entries()).map(([name, value]) => ({ name, value }));

      // 8. Cabinets by Status (Mocked based on usage_type or random status)
      const cabinetStatusMap = new Map<string, number>();
      cabinets.forEach(() => {
          // Use usage_type as a proxy for "Type" distribution, or mock "Status"
          // Requirement says "Cabinet Total (by Usage Status)"
          // Let's use usage_type mapped to Chinese first as it's real data
          // If we strictly want "Status" (Active/Idle), we have to mock it as no column exists.
          // Let's Mock Status for "Usage Status" requirement.
          const statuses = Object.values(CABINET_STATUS_MAP);
          const status = statuses[Math.floor(Math.random() * statuses.length)];
          cabinetStatusMap.set(status, (cabinetStatusMap.get(status) || 0) + 1);
      });
      const cabinetsByStatus = Array.from(cabinetStatusMap.entries()).map(([name, value]) => ({ name, value }));

      setData({
        totalAssets,
        totalStations,
        totalRooms,
        totalCabinets,
        totalValue,
        assetsByType,
        valueTrend,
        stationLocations,
        stationsByRegion,
        roomsByLevel,
        cabinetsByStatus,
        devicesByType: assetsByType, // Same as assetsByType
        isLoading: false,
      });
    } catch (error) {
      console.error('Failed to fetch asset data:', error);
      setData((prev) => ({ ...prev, isLoading: false }));
    }
  };

  useEffect(() => {
    if (shouldFetch) {
      fetchData();
    }
    // Removed auto refresh to prevent performance issues
    // const interval = setInterval(fetchData, 15000);
    // return () => clearInterval(interval);
  }, [shouldFetch]);

  return data;
};
