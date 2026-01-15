import React from 'react';
import ReactECharts from 'echarts-for-react';

interface Props {
  data: { name: string; value: number }[];
}

export const RoomLevelChart: React.FC<Props> = ({ data }) => {
  const option = {
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10, 14, 23, 0.9)',
      borderColor: '#3b82f6',
      textStyle: { color: '#e2e8f0' }
    },
    legend: {
      top: '5%',
      left: 'center',
      textStyle: { color: '#94a3b8' }
    },
    series: [
      {
        name: '机房等级',
        type: 'pie',
        radius: ['40%', '60%'],
        roseType: 'radius',
        itemStyle: {
          borderRadius: 5,
          borderColor: '#0f172a',
          borderWidth: 2
        },
        label: {
          color: '#cbd5e1'
        },
        labelLine: {
          lineStyle: {
            color: '#475569'
          }
        },
        data: data.map((item, index) => ({
            value: item.value,
            name: item.name,
            itemStyle: {
                color: [
                    '#3b82f6', '#0ea5e9', '#6366f1', '#8b5cf6'
                ][index % 4],
                shadowBlur: 20,
                shadowColor: 'rgba(59, 130, 246, 0.3)'
            }
        }))
      }
    ]
  };

  return (
    <ReactECharts option={option} style={{ height: '100%', width: '100%' }} theme="dark" />
  );
};
