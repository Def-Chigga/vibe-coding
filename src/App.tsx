import { ConfigProvider, theme } from 'antd'
import zhCN from 'antd/locale/zh_CN'
import { MainLayout } from './components/layout/MainLayout'
import './index.css'

function App() {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        algorithm: theme.darkAlgorithm,
        token: {
          colorPrimary: '#00a8ff',
          colorBgBase: '#0a0e17',
          colorBgContainer: '#0d1423',
          colorText: 'rgba(233, 242, 255, 0.92)',
          colorTextHeading: 'rgba(233, 242, 255, 0.96)',
          colorTextSecondary: 'rgba(164, 186, 214, 0.82)',
          colorBorder: 'rgba(0, 168, 255, 0.18)',
          colorBorderSecondary: 'rgba(0, 168, 255, 0.12)',
          fontFamily: 'Rajdhani, Inter, system-ui, -apple-system, Segoe UI, Roboto, sans-serif',
        },
      }}
    >
      <MainLayout />
    </ConfigProvider>
  )
}

export default App
