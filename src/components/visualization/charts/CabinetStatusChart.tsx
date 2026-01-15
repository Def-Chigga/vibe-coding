import React from 'react';
import ReactECharts from 'echarts-for-react';

interface Props {
  data: { name: string; value: number }[];
}

export const CabinetStatusChart: React.FC<Props> = ({ data }) => {
  const total = data.reduce((sum, item) => sum + (item.value || 0), 0)
  const used = (data.find(d => d.name === '使用中')?.value || 0) + (data.find(d => d.name === '已满')?.value || 0)
  const utilization = total > 0 ? Math.round((used / total) * 100) : 0

  const option = {
    animationDurationUpdate: 300,
    animationEasingUpdate: 'cubicOut',
    tooltip: {
      trigger: 'item',
      backgroundColor: 'rgba(10,14,23,0.92)',
      borderColor: 'rgba(0,168,255,0.25)',
      borderWidth: 1,
      textStyle: { color: 'rgba(233,242,255,0.92)' },
    },
    legend: {
      orient: 'vertical',
      left: 'left',
      textStyle: { color: 'rgba(164,186,214,0.82)' },
    },
    series: [
      {
        name: '机柜负载',
        type: 'gauge',
        center: ['68%', '52%'],
        radius: '78%',
        min: 0,
        max: 100,
        splitNumber: 5,
        axisLine: {
          lineStyle: {
            width: 10,
            color: [
              [0.7, '#23ff9a'],
              [0.9, '#ffb020'],
              [1, '#ff3b5c'],
            ],
          },
        },
        axisTick: {
          distance: -12,
          lineStyle: { color: 'rgba(233,242,255,0.18)', width: 1 },
          length: 6,
        },
        splitLine: {
          distance: -12,
          length: 12,
          lineStyle: { color: 'rgba(233,242,255,0.22)', width: 1.5 },
        },
        axisLabel: { color: 'rgba(164,186,214,0.82)', distance: 14, fontSize: 10 },
        pointer: { length: '62%', width: 3 },
        itemStyle: { color: '#00a8ff' },
        progress: { show: false },
        detail: {
          valueAnimation: true,
          formatter: '{value}%',
          color: 'rgba(233,242,255,0.92)',
          fontSize: 28,
          offsetCenter: [0, '68%'],
        },
        title: {
          offsetCenter: [0, '42%'],
          color: 'rgba(164,186,214,0.82)',
          fontSize: 12,
        },
        data: [{ value: utilization, name: '机柜负载' }],
      },
      {
        name: '机柜状态',
        type: 'pie',
        radius: ['26%', '40%'],
        center: ['30%', '52%'],
        avoidLabelOverlap: false,
        label: {
          show: false,
          position: 'center',
        },
        emphasis: {
          label: {
            show: true,
            fontSize: 18,
            fontWeight: 'bold',
            color: 'rgba(233,242,255,0.92)',
          },
        },
        labelLine: {
          show: false,
        },
        data: data,
        itemStyle: {
            borderRadius: 5,
            borderColor: 'rgba(0,168,255,0.16)',
            borderWidth: 2,
            shadowBlur: 14,
            shadowColor: 'rgba(0,168,255,0.12)'
        }
      },
    ],
  };

  return (
    <ReactECharts option={option} style={{ height: '100%', width: '100%' }} theme="dark" />
  );
};
