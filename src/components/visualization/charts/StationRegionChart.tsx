import React from 'react';
import ReactECharts from 'echarts-for-react';
import * as echarts from 'echarts';

interface Props {
  data: { name: string; value: number }[];
}

export const StationRegionChart: React.FC<Props> = ({ data }) => {
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'shadow' },
      backgroundColor: 'rgba(10, 14, 23, 0.9)',
      borderColor: '#3b82f6',
      textStyle: { color: '#e2e8f0' }
    },
    grid: {
      top: '10%',
      left: '3%',
      right: '4%',
      bottom: '5%',
      containLabel: true
    },
    xAxis: {
      type: 'value',
      splitLine: { lineStyle: { color: '#1e293b', type: 'dashed' } },
      axisLabel: { color: '#94a3b8' }
    },
    yAxis: {
      type: 'category',
      data: data.map(d => d.name),
      axisLine: { lineStyle: { color: '#334155' } },
      axisLabel: { color: '#94a3b8' }
    },
    series: [
      {
        name: '场站数量',
        type: 'bar',
        barWidth: 15,
        itemStyle: {
          borderRadius: [0, 20, 20, 0],
          color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
            { offset: 0, color: '#3b82f6' },
            { offset: 1, color: '#06b6d4' }
          ]),
          shadowColor: 'rgba(59, 130, 246, 0.5)',
          shadowBlur: 10
        },
        data: data.map(d => d.value)
      }
    ]
  };

  return (
    <ReactECharts option={option} style={{ height: '100%', width: '100%' }} theme="dark" />
  );
};
