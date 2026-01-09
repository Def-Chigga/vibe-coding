import React, { useState } from 'react';
import { Button, Spin, DatePicker, Radio } from 'antd';
import { CloseOutlined, BankOutlined, AppstoreOutlined, HddOutlined, ApiOutlined, DollarOutlined } from '@ant-design/icons';
import { useAssetData } from './useAssetData';
import { AssetTypePieChart } from './charts/AssetTypePieChart';
import { AssetValueTrendChart } from './charts/AssetValueTrendChart';
import { GeoHeatMap } from './charts/GeoHeatMap';
import { StationRegionChart } from './charts/StationRegionChart';
import { RoomLevelChart } from './charts/RoomLevelChart';
import { CabinetStatusChart } from './charts/CabinetStatusChart';
import dayjs from 'dayjs';

const { RangePicker } = DatePicker;

interface Props {
  visible: boolean;
  onClose: () => void;
}

const MetricCard: React.FC<{ title: string; value: number | string; icon: React.ReactNode; color: string; unit?: string }> = ({ title, value, icon, color, unit }) => (
    <div className="holo-panel flex items-center gap-4 flex-1 min-w-[180px] p-4 relative overflow-hidden group">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out z-0 pointer-events-none" />
        <div className={`p-3 rounded-full bg-opacity-20 ${color} flex items-center justify-center text-2xl z-10`}>
            {icon}
        </div>
        <div className="z-10">
            <div className="text-slate-400 text-sm">{title}</div>
            <div className="text-2xl font-bold text-white flex items-baseline gap-1">
                {value}
                {unit && <span className="text-sm font-normal text-slate-500">{unit}</span>}
            </div>
        </div>
    </div>
);

export const Dashboard: React.FC<Props> = ({ visible, onClose }) => {
  const { 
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
      isLoading 
  } = useAssetData(visible);

  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('year');
  const [queryLoading, setQueryLoading] = useState(false);

  const handleTimeRangeChange = (e: any) => {
    setTimeRange(e.target.value);
    setQueryLoading(true);
    // Simulate data fetching delay
    setTimeout(() => {
        setQueryLoading(false);
    }, 800);
  };

  const handleDateRangeChange = () => {
    setQueryLoading(true);
    // Simulate data fetching delay
    setTimeout(() => {
        setQueryLoading(false);
    }, 1000);
  };

  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/95 backdrop-blur-md flex flex-col p-6 overflow-hidden animate-in fade-in duration-300" style={{ background: 'radial-gradient(circle at center, #1a2030 0%, #0a0e17 100%)' }}>
      {/* Header */}
      <div className="flex justify-between items-center mb-4 border-b border-slate-700/50 pb-2 flex-shrink-0">
        <div className="flex items-center gap-4">
            <div>
                <h1 className="text-2xl font-bold text-white tracking-wider flex items-center gap-2" style={{ textShadow: '0 0 10px rgba(59, 130, 246, 0.5)' }}>
                    <span className="text-tech-highlight text-3xl">❖</span>
                    资产数据可视化大屏
                </h1>
                <p className="text-slate-400 text-xs mt-1 tracking-widest uppercase">实时监控中心 • Data Visualization Center</p>
            </div>
            <div className="ml-8">
                 <Radio.Group value={timeRange} onChange={handleTimeRangeChange} buttonStyle="solid" size="small" className="glass-radio-group">
                    <Radio.Button value="week">本周</Radio.Button>
                    <Radio.Button value="month">本月</Radio.Button>
                    <Radio.Button value="year">全年</Radio.Button>
                 </Radio.Group>
                 <RangePicker 
                    size="small" 
                    className="ml-2 glass-picker" 
                    style={{ width: 240 }} 
                    defaultValue={[dayjs().subtract(1, 'year'), dayjs()]} 
                    onChange={handleDateRangeChange}
                 />
            </div>
        </div>
        <div className="flex items-center gap-4">
           <div className="text-slate-400 text-sm font-mono">DATE: {new Date().toLocaleDateString()} TIME: {new Date().toLocaleTimeString()}</div>
           <Button 
            type="text" 
            icon={<CloseOutlined className="text-xl text-white hover:text-red-400 transition-colors" />} 
            onClick={onClose} 
           />
        </div>
      </div>

      <Spin spinning={isLoading || queryLoading} tip="数据分析中..." wrapperClassName="spin-container flex-1 flex flex-col min-h-0">
          <div className="h-full flex-1 flex flex-col min-h-0">
              {/* KPI Cards Row */}
              <div className="flex gap-4 mb-4 flex-shrink-0 overflow-x-auto pb-2">
                  <MetricCard 
                    title="场站总数" 
                    value={totalStations} 
                    icon={<BankOutlined className="text-blue-400" />} 
                    color="bg-blue-500"
                    unit="个"
                  />
                  <MetricCard 
                    title="机房总数" 
                    value={totalRooms} 
                    icon={<AppstoreOutlined className="text-purple-400" />} 
                    color="bg-purple-500"
                    unit="个"
                  />
                  <MetricCard 
                    title="机柜总数" 
                    value={totalCabinets} 
                    icon={<HddOutlined className="text-cyan-400" />} 
                    color="bg-cyan-500"
                    unit="个"
                  />
                  <MetricCard 
                    title="设备总数" 
                    value={totalAssets.toLocaleString()} 
                    icon={<ApiOutlined className="text-green-400" />} 
                    color="bg-green-500"
                    unit="台"
                  />
                  <MetricCard 
                    title="资产总价值" 
                    value={(totalValue / 10000).toFixed(1)} 
                    icon={<DollarOutlined className="text-yellow-400" />} 
                    color="bg-yellow-500"
                    unit="万元"
                  />
              </div>

              {/* Main Content Grid */}
              <div className="flex-1 grid grid-cols-4 gap-4 min-h-0">
                  {/* Left Column */}
                  <div className="col-span-1 flex flex-col gap-4 min-h-0">
                      <div className="holo-panel flex-1 flex flex-col min-h-0">
                          <div className="holo-titlebar">
                              <div className="holo-title">
                                  <span className="text-tech-highlight">❖</span>
                                  区域分布统计
                              </div>
                              <div className="holo-subtitle">REGION STATS</div>
                          </div>
                          <div className="holo-content flex-1 min-h-0 relative">
                              <StationRegionChart data={stationsByRegion} />
                          </div>
                      </div>
                      <div className="holo-panel flex-1 flex flex-col min-h-0">
                          <div className="holo-titlebar">
                              <div className="holo-title">
                                  <span className="text-tech-highlight">❖</span>
                                  机房等级分布
                              </div>
                              <div className="holo-subtitle">ROOM LEVEL</div>
                          </div>
                          <div className="holo-content flex-1 min-h-0 relative">
                              <RoomLevelChart data={roomsByLevel} />
                          </div>
                      </div>
                  </div>

                  {/* Center Column */}
                  <div className="col-span-2 flex flex-col gap-4 min-h-0">
                      <div className="holo-panel flex-[2] flex flex-col min-h-0">
                          <div className="holo-titlebar">
                              <div className="holo-title">
                                  <span className="text-tech-highlight">❖</span>
                                  场站地理分布热力图
                              </div>
                              <div className="holo-subtitle">GEO DISTRIBUTION</div>
                          </div>
                          <div className="holo-content flex-1 min-h-0 relative">
                              <GeoHeatMap data={stationLocations} />
                          </div>
                      </div>
                      <div className="holo-panel flex-1 flex flex-col min-h-0">
                          <div className="holo-titlebar">
                              <div className="holo-title">
                                  <span className="text-tech-highlight">❖</span>
                                  资产价值趋势
                              </div>
                              <div className="holo-subtitle">VALUE TREND</div>
                          </div>
                          <div className="holo-content flex-1 min-h-0 relative">
                              <AssetValueTrendChart data={valueTrend} />
                          </div>
                      </div>
                  </div>

                  {/* Right Column */}
                  <div className="col-span-1 flex flex-col gap-4 min-h-0">
                      <div className="holo-panel flex-1 flex flex-col min-h-0">
                          <div className="holo-titlebar">
                              <div className="holo-title">
                                  <span className="text-tech-highlight">❖</span>
                                  资产分类占比
                              </div>
                              <div className="holo-subtitle">ASSET TYPE</div>
                          </div>
                          <div className="holo-content flex-1 min-h-0 relative">
                               <AssetTypePieChart data={assetsByType} />
                          </div>
                      </div>
                      <div className="holo-panel flex-1 flex flex-col min-h-0">
                          <div className="holo-titlebar">
                              <div className="holo-title">
                                  <span className="text-tech-highlight">❖</span>
                                  机柜容量状态
                              </div>
                              <div className="holo-subtitle">CABINET STATUS</div>
                          </div>
                          <div className="holo-content flex-1 min-h-0 relative">
                              <CabinetStatusChart data={cabinetsByStatus} />
                          </div>
                      </div>
                  </div>
              </div>
          </div>
      </Spin>
    </div>
  );
};
