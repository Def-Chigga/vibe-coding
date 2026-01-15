import React from 'react';
import ReactECharts from 'echarts-for-react';

// Note: BMap requires Baidu Map API Key. 
// For this demo, we will use ECharts Geo component with a standard JSON map or simply scatter on a coordinate system if no map data is available.
// Given we don't have map json files locally, we will use a "Scatter on Coordinate System" approach simulating a map or a simple heatmap.
// Or we can register a map if we had the JSON.
// Let's use a simple coordinate system for now to represent "Geographic Distribution" abstractly if we can't load a real map json.
// BETTER: Use 'world' or 'china' map if available online, but we can't fetch.
// ALTERNATIVE: Use a simple heatmap on a Cartesian coordinate system with an image background of a map, or just abstract scatter.

// Let's try to use a registered map if we can assume one is available, otherwise fallback to scatter.
// For this environment, I'll implement a heatmap on a generic coordinate system.

interface Props {
  data: { name: string; lat: number; lng: number; value: number }[];
}

export const GeoHeatMap: React.FC<Props> = ({ data }) => {
  // NOTE: Since we don't have the map JSON, we'll render a placeholder message or use a scatter plot on cartesian
  // if 'geo' fails to render.
  // Actually, without map data, 'geo' component won't show the land.
  // Let's switch to a coordinate system that doesn't strictly require a map file for the "Heatmap" effect,
  // OR we just provide a basic scatter plot on an abstract grid.
  
  const fallbackOption = {
      animationDurationUpdate: 300,
      animationEasingUpdate: 'cubicOut',
      tooltip: {},
      xAxis: {
          type: 'value',
          name: '经度',
          min: 70,
          max: 140,
          splitLine: { show: false },
          axisLabel: { color: 'rgba(164,186,214,0.82)' },
          axisLine: { lineStyle: { color: 'rgba(0,168,255,0.18)' } },
          nameTextStyle: { color: 'rgba(164,186,214,0.82)' },
      },
      yAxis: {
          type: 'value',
          name: '纬度',
          min: 15,
          max: 55,
          splitLine: { show: false },
          axisLabel: { color: 'rgba(164,186,214,0.82)' },
          axisLine: { lineStyle: { color: 'rgba(0,168,255,0.18)' } },
          nameTextStyle: { color: 'rgba(164,186,214,0.82)' },
      },
      series: [
          {
              symbolSize: 20,
              data: data.map(d => [d.lng, d.lat]),
              type: 'scatter',
              itemStyle: {
                  color: 'rgba(0,168,255,0.92)',
                  shadowBlur: 18,
                  shadowColor: 'rgba(0,168,255,0.22)',
                  borderColor: 'rgba(233,242,255,0.14)',
                  borderWidth: 1,
              }
          }
      ]
  };

  return (
    <ReactECharts option={fallbackOption} style={{ height: '100%', width: '100%' }} theme="dark" />
  );
};
