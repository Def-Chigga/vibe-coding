import React, { useRef } from 'react';
import ReactECharts from 'echarts-for-react';

interface Props {
  data: { name: string; value: number }[];
  total: number;
}

export const AssetRingChart: React.FC<Props> = ({ data, total }) => {
  const chartRef = useRef<ReactECharts>(null);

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
      top: '5%',
      left: 'center',
      textStyle: { color: 'rgba(164,186,214,0.82)' },
    },
    series: [
      {
        name: '资产总量',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: {
          borderRadius: 10,
          borderColor: 'rgba(0,168,255,0.18)',
          borderWidth: 2,
          shadowBlur: 18,
          shadowColor: 'rgba(0,168,255,0.16)',
        },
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
            formatter: `{b}\n{c}`,
          },
        },
        labelLine: {
          show: false,
        },
        data: data.length > 0 ? data : [{ value: 0, name: '无数据' }],
      },
    ],
    // 在圆环中心显示 total
    graphic: {
      type: 'text',
      left: 'center',
      top: 'center',
      style: {
        text: `总计\n${total}`,
        textAlign: 'center',
        fill: 'rgba(233,242,255,0.92)',
        fontSize: 16,
        fontWeight: 'bold',
        lineHeight: 24,
      },
    },
  };

  return (
    <ReactECharts 
      ref={chartRef} 
      option={option} 
      style={{ height: '100%', width: '100%' }} 
      theme="dark"
    />
  );
};
