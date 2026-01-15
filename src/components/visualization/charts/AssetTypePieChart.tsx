import React from 'react';
import ReactECharts from 'echarts-for-react';

interface Props {
  data: { name: string; value: number }[];
}

export const AssetTypePieChart: React.FC<Props> = ({ data }) => {
  const option = {
    animationDurationUpdate: 1000,
    animationEasingUpdate: 'cubicOut',
    tooltip: {
      show: true,
      backgroundColor: 'rgba(10,14,23,0.92)',
      borderColor: 'rgba(0,168,255,0.25)',
      borderWidth: 1,
      textStyle: { color: 'rgba(233,242,255,0.92)' },
      formatter: (params: any) => {
        return `${params.marker} ${params.name}: ${params.value} (${params.percent}%)`;
      }
    },
    legend: {
      orient: 'vertical',
      right: 10,
      top: 'center',
      textStyle: { color: 'rgba(164,186,214,0.82)' },
      itemWidth: 10,
      itemHeight: 10,
    },
    series: [
      {
        type: 'pie',
        name: '资产分类',
        radius: ['40%', '60%'],
        center: ['50%', '50%'],
        avoidLabelOverlap: true,
        data: data.map((item, index) => ({
          name: item.name,
          value: item.value,
          itemStyle: {
            color: [
                '#3b82f6', '#06b6d4', '#8b5cf6', '#10b981', '#f59e0b'
            ][index % 5]
          }
        })),
        itemStyle: {
          borderWidth: 1,
          borderColor: '#1e293b'
        },
        label: {
          show: true,
          color: 'rgba(233,242,255,0.9)',
          formatter: '{b}'
        },
        emphasis: {
            label: {
                show: true,
                fontSize: 16,
                fontWeight: 'bold',
                color: '#fff'
            }
        },
        labelLine: {
            show: true,
            lineStyle: {
                color: 'rgba(255,255,255,0.3)'
            }
        }
      }
    ]
  };

  return (
    <ReactECharts option={option} style={{ height: '100%', width: '100%' }} theme="dark" />
  );
};
