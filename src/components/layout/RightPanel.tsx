import { useState } from 'react'
import { Button, Tooltip } from 'antd'
import { AlertTriangle, ChevronsLeft, ChevronsRight, Info } from 'lucide-react'
import { AssetDetailsPanel } from '../panels/AssetDetailsPanel'
import { AlarmPanel } from './AlarmPanel'

export const RightPanel = () => {
  const [collapsed, setCollapsed] = useState(false)

  return (
    <div 
      id="guide-right-panel"
      className={`holo-panel dock-right ${collapsed ? 'is-collapsed' : ''}`}
    >
        {/* Toggle Button */}
        <div className="holo-titlebar">
          {!collapsed ? (
            <>
              <div className="holo-title">
                <span className="led" style={{ color: 'var(--sci-accent)', background: 'var(--sci-accent)' }} />
                资产监控
              </div>
              <Button
                type="text"
                size="small"
                icon={<ChevronsRight size={18} />}
                className="text-white/70 hover:text-white hover:bg-white/5"
                onClick={() => setCollapsed(true)}
              />
            </>
          ) : (
            <Button
              type="text"
              size="small"
              icon={<ChevronsLeft size={18} />}
              className="text-white/80 hover:text-white hover:bg-white/5"
              onClick={() => setCollapsed(false)}
            />
          )}
        </div>

        {!collapsed && (
            <div className="flex-1 flex flex-col overflow-hidden">
                {/* Top: Asset Details (60%) */}
                <div className="flex-shrink-0 h-[60%] flex flex-col border-b border-white/5">
                    <div className="holo-titlebar">
                        <div className="holo-title">
                          <Info size={16} />
                          资产详情
                        </div>
                    </div>
                    <div className="flex-1 overflow-auto sci-scroll">
                         <AssetDetailsPanel />
                    </div>
                </div>

                {/* Bottom: Alarms (40%) */}
                <div className="flex-1 flex flex-col min-h-0">
                     <div className="holo-titlebar">
                        <div className="holo-title">
                          <AlertTriangle size={16} />
                          实时告警
                        </div>
                     </div>
                    <div className="flex-1 overflow-hidden">
                        <AlarmPanel />
                    </div>
                </div>
            </div>
        )}
        
        {collapsed && (
             <div className="flex flex-col items-center gap-4 py-4">
                 <Tooltip title="资产详情" placement="left">
                    <Button type="text" icon={<Info size={18} />} className="text-white/80 hover:text-white" />
                 </Tooltip>
                 <Tooltip title="实时告警" placement="left">
                    <Button type="text" icon={<AlertTriangle size={18} />} className="text-white/80 hover:text-white" />
                 </Tooltip>
             </div>
        )}
    </div>
  )
}
