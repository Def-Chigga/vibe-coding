 
import { Tree, Spin, Dropdown, MenuProps, Button, Modal as AntModal, message, Input } from 'antd'
import type { TreeProps } from 'antd'
import { 
    DownOutlined, 
    PlusOutlined, 
    EditOutlined, 
    DeleteOutlined, 
    ExclamationCircleOutlined, 
    SearchOutlined,
    BankOutlined,
    AppstoreOutlined,
    HddOutlined,
    ApiOutlined,
    ReloadOutlined,
    PlusSquareOutlined
} from '@ant-design/icons'
import { EmptyState } from '../ui/EmptyState'
import { useEffect, useState, useCallback, useMemo, useRef } from 'react'
import { api } from '../../services/api'
import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { setCurrentStation, setCurrentRoom, setSelectedAsset, setIsSceneLoading, triggerSceneRefresh, setModalState } from '../../store/slices/appSlice'
import { Database } from '../../types/database.types'

type Station = Database['public']['Tables']['stations']['Row']
type Room = Database['public']['Tables']['rooms']['Row']
type Cabinet = Database['public']['Tables']['cabinets']['Row']
type Device = Database['public']['Tables']['devices']['Row']

// Extended types for tree structure
interface TreeNode {
  title: string | React.ReactNode
  key: string
  type: 'station' | 'room' | 'cabinet' | 'device'
  data: Station | Room | Cabinet | Device
  children?: TreeNode[]
  isLeaf?: boolean
  icon?: React.ReactNode
}

export const AssetTree = () => {
  const currentRoom = useAppSelector(state => state.app.currentRoom)
  const currentStation = useAppSelector(state => state.app.currentStation)
  const selectedAsset = useAppSelector(state => state.app.selectedAsset)
  const sceneRefreshTrigger = useAppSelector(state => state.app.sceneRefreshTrigger)
  const [treeData, setTreeData] = useState<TreeNode[]>([])

  // Refs to access latest state in useCallback without triggering re-renders
  const currentRoomRef = useRef(currentRoom)
  const currentStationRef = useRef(currentStation)
  const selectedAssetRef = useRef(selectedAsset)
  const addStationBtnRef = useRef<HTMLButtonElement>(null)

  const [selectedKeys, setSelectedKeys] = useState<React.Key[]>([])

  useEffect(() => { currentRoomRef.current = currentRoom }, [currentRoom])
  useEffect(() => { currentStationRef.current = currentStation }, [currentStation])

  // Persist current location
  useEffect(() => {
    if (currentStation) localStorage.setItem('lastVisitedStationId', currentStation.id)
    if (currentRoom) localStorage.setItem('lastVisitedRoomId', currentRoom.id)
  }, [currentStation, currentRoom])

  useEffect(() => {
    // Defer tree selection update to prevent blocking UI/Camera animation
    const timer = setTimeout(() => {
        if (!selectedAsset) {
          if (selectedKeys.length > 0) {
            setSelectedKeys([])
          }
          return
        }

        const { type, data } = selectedAsset
        const key = `${type}-${data.id}`
        
        // Prevent infinite loop if the selection originated from the tree itself
        if (selectedKeys.includes(key)) return

        // Find path to expand
        let path: React.Key[] = []
        
        const findPath = (nodes: TreeNode[], targetKey: string, currentPath: React.Key[]): boolean => {
          for (const node of nodes) {
            if (node.key === targetKey) {
              path = [...currentPath]
              return true
            }
            if (node.children) {
              if (findPath(node.children, targetKey, [...currentPath, node.key])) {
                return true
              }
            }
          }
          return false
        }

        if (findPath(treeData, key, [])) {
            setExpandedKeys(prev => {
                const newKeys = new Set([...prev, ...path])
                return Array.from(newKeys)
            })
            setSelectedKeys([key])
            
            // Scroll to the node if possible
            setTimeout(() => {
                const element = document.querySelector(`[title="${data.name}"]`)
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' })
                }
            }, 100)
        }
    }, 100)

    return () => clearTimeout(timer)
  }, [selectedAsset, treeData, selectedKeys])

  const [loading, setLoading] = useState(false)
  const [searchValue, setSearchValue] = useState('')
  const [expandedKeys, setExpandedKeys] = useState<React.Key[]>([])
  const [autoExpandParent, setAutoExpandParent] = useState(true)

  const dispatch = useAppDispatch()

  const buildTree = (stations: Station[], rooms: Room[], cabinets: Cabinet[], devices: Device[]): TreeNode[] => {
    // Optimization: Use Map for O(1) lookup instead of O(N) filter
    // Group devices by cabinet_id
    const devicesByCabinet = new Map<string, Device[]>()
    devices.forEach(d => {
        if (!d.cabinet_id) return
        if (!devicesByCabinet.has(d.cabinet_id)) devicesByCabinet.set(d.cabinet_id, [])
        devicesByCabinet.get(d.cabinet_id)!.push(d)
    })

    // Group cabinets by room_id
    const cabinetsByRoom = new Map<string, Cabinet[]>()
    cabinets.forEach(c => {
        if (!c.room_id) return
        if (!cabinetsByRoom.has(c.room_id)) cabinetsByRoom.set(c.room_id, [])
        cabinetsByRoom.get(c.room_id)!.push(c)
    })

    // Group rooms by station_id
    const roomsByStation = new Map<string, Room[]>()
    rooms.forEach(r => {
        if (!r.station_id) return
        if (!roomsByStation.has(r.station_id)) roomsByStation.set(r.station_id, [])
        roomsByStation.get(r.station_id)!.push(r)
    })

    return stations.map(station => {
      const stationRooms = roomsByStation.get(station.id) || []
      const roomNodes = stationRooms.map(room => {
        const roomCabinets = cabinetsByRoom.get(room.id) || []
        const cabinetNodes = roomCabinets.map(cabinet => {
          const cabinetDevices = devicesByCabinet.get(cabinet.id) || []
          const deviceNodes = cabinetDevices.map(device => ({
            title: device.name,
            key: `device-${device.id}`,
            type: 'device' as const,
            data: device,
            isLeaf: true,
            icon: <ApiOutlined className="text-purple-400" />
          }))
          return {
            title: cabinet.name,
            key: `cabinet-${cabinet.id}`,
            type: 'cabinet' as const,
            data: cabinet,
            children: deviceNodes,
            isLeaf: deviceNodes.length === 0,
            icon: <HddOutlined className="text-emerald-400" />
          }
        })
        return {
          title: room.name,
          key: `room-${room.id}`,
          type: 'room' as const,
          data: room,
          children: cabinetNodes,
          isLeaf: cabinetNodes.length === 0,
          icon: <AppstoreOutlined className="text-blue-400" />
        }
      })
      return {
        title: station.name,
        key: `station-${station.id}`,
        type: 'station' as const,
        data: station,
        children: roomNodes,
        isLeaf: roomNodes.length === 0,
        icon: <BankOutlined className="text-amber-400" />
      }
    })
  }

  const loadFullTree = useCallback(async (isRefresh = false) => {
    if(!isRefresh) setLoading(true)
    try {
        const { stations, rooms, cabinets, devices } = await api.getFullTree()
        const nodes = buildTree(stations, rooms, cabinets, devices)
        setTreeData(nodes)
        
        if (isRefresh) {
            const hasStations = (stations as any[])?.length > 0
            if (!hasStations) {
                dispatch(setCurrentStation(null))
                dispatch(setCurrentRoom(null))
                dispatch(setSelectedAsset(null))
                setSelectedKeys([])
                setExpandedKeys([])
                localStorage.removeItem('lastVisitedStationId')
                localStorage.removeItem('lastVisitedRoomId')
                return
            }

            const currentStation = currentStationRef.current
            if (currentStation) {
                const updatedStation = stations.find((s: any) => s.id === currentStation.id)
                if (updatedStation) {
                    dispatch(setCurrentStation(updatedStation))
                } else {
                    dispatch(setCurrentStation(null))
                    localStorage.removeItem('lastVisitedStationId')
                }
            }

            // Update current room if it exists (to sync dimensions)
            const currentRoom = currentRoomRef.current
            if (currentRoom) {
                const updatedRoom = rooms.find((r: any) => r.id === currentRoom.id)
                if (updatedRoom) {
                    dispatch(setCurrentRoom(updatedRoom))
                } else {
                    dispatch(setCurrentRoom(null))
                    localStorage.removeItem('lastVisitedRoomId')
                }
            }
            
            // Update selected asset if it exists (to sync details)
            const selectedAsset = selectedAssetRef.current
            if (selectedAsset) {
                let updatedData = null
                if (selectedAsset.type === 'station') updatedData = stations.find((s: any) => s.id === selectedAsset.data.id)
                else if (selectedAsset.type === 'room') updatedData = rooms.find((r: any) => r.id === selectedAsset.data.id)
                else if (selectedAsset.type === 'cabinet') updatedData = cabinets.find((c: any) => c.id === selectedAsset.data.id)
                else if (selectedAsset.type === 'device') updatedData = devices.find((d: any) => d.id === selectedAsset.data.id)
                
                if (updatedData) {
                    dispatch(setSelectedAsset({ type: selectedAsset.type, data: updatedData }))
                } else {
                    dispatch(setSelectedAsset(null))
                    setSelectedKeys([])
                }
            }
        }

        // Default selection logic (only on initial load)
        if (!isRefresh && (stations as any[])?.length > 0 && !currentStationRef.current) {
            // const lastStationId = localStorage.getItem('lastVisitedStationId')
            // const lastRoomId = localStorage.getItem('lastVisitedRoomId')
            
            let targetStation = (stations as any[])[0]
            let targetRoom = null

            /* 
            // Commenting out localStorage restoration to enforce "default loading flow" requirement
            // Requirement: Always select first station and its first room on initial load
            if (lastStationId) {
                const foundStation = (stations as any[]).find((s: any) => s.id === lastStationId)
                if (foundStation) {
                    targetStation = foundStation
                    if (lastRoomId) {
                        targetRoom = (rooms as any[]).find((r: any) => r.id === lastRoomId && r.station_id === foundStation.id)
                    }
                }
            }
            */

            // Fallback if no valid stored room found or no storage
            if (!targetRoom) {
                // Find the first room of the target station
                // Assuming rooms array is not guaranteed to be sorted by station_id or anything, 
                // but we want the "first" room that belongs to this station.
                // Note: Array.find returns the first match.
                targetRoom = (rooms as any[]).find((r: any) => r.station_id === targetStation.id)
            }

            dispatch(setIsSceneLoading(true))
            dispatch(setCurrentStation(targetStation))
            setExpandedKeys([`station-${targetStation.id}`])
            
            if (targetRoom) {
                dispatch(setCurrentRoom(targetRoom))
                setSelectedKeys([`room-${targetRoom.id}`])
                dispatch(setSelectedAsset({ type: 'room', data: targetRoom }))
            }
            
            // Turn off loading after a delay to ensure UI shows the loading state
            setTimeout(() => {
                dispatch(setIsSceneLoading(false))
            }, 1000)
        }
    } catch (error) {
        console.error('Failed to load asset tree', error)
        message.error('加载资产数据失败')
    } finally {
        if(!isRefresh) setLoading(false)
    }
  }, [dispatch])

  // Initial load
  useEffect(() => {
    loadFullTree()
  }, [loadFullTree])

  useEffect(() => {
    if (sceneRefreshTrigger > 0) {
        // Debounce tree refresh to prevent UI freeze
        const timer = setTimeout(() => {
            loadFullTree(true)
        }, 100)
        return () => clearTimeout(timer)
    }
  }, [sceneRefreshTrigger, loadFullTree])

  const refreshTree = () => {
      loadFullTree(true)
      dispatch(triggerSceneRefresh())
  }

  const loadingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const onSelect: TreeProps['onSelect'] = (selectedKeys, info) => {
    if (selectedKeys.length === 0) return
    
    const node = info.node as unknown as TreeNode
    const { type, data } = node
    
    let targetSelectedKeys = selectedKeys
    let targetAsset = { type, data }

    const triggerSceneLoading = () => {
        if (loadingTimeoutRef.current) clearTimeout(loadingTimeoutRef.current)
        dispatch(setIsSceneLoading(true))
        loadingTimeoutRef.current = setTimeout(() => {
            dispatch(setIsSceneLoading(false))
            loadingTimeoutRef.current = null
        }, 800)
    }

    if (type === 'station') {
      dispatch(setCurrentStation(data as Station))
      // Try to switch to first room of this station
      if (node.children && node.children.length > 0) {
          const firstRoomNode = node.children[0]
          const targetRoom = firstRoomNode.data as Room
          
          // Redirect selection to first room
          targetSelectedKeys = [firstRoomNode.key]
          targetAsset = { type: 'room', data: targetRoom }
          
          // Ensure station is expanded
          setExpandedKeys(prev => {
              if (prev.includes(node.key)) return prev
              return [...prev, node.key]
          })

          if (!currentRoom || currentRoom.id !== targetRoom.id) {
              triggerSceneLoading()
              dispatch(setCurrentRoom(targetRoom))
          }
      }
    } else if (type === 'room') {
      const targetRoom = data as Room
      if (!currentRoom || currentRoom.id !== targetRoom.id) {
          triggerSceneLoading()
          dispatch(setCurrentRoom(targetRoom))
      }
    } else if (type === 'cabinet') {
       const cabinet = data as Cabinet
       // Find parent room and station
       let parentRoom: Room | null = null
       let parentStation: Station | null = null
       
       // Search for the room in treeData
       for (const stationNode of treeData) {
         if (stationNode.children) {
            const found = stationNode.children.find(r => r.data.id === cabinet.room_id)
            if (found) {
                parentRoom = found.data as Room
                parentStation = stationNode.data as Station
                break
            }
         }
       }

       if (parentRoom) {
           if (!currentRoom || currentRoom.id !== parentRoom.id) {
               triggerSceneLoading()
               dispatch(setCurrentRoom(parentRoom))
           }
           if (parentStation && (!currentStation || currentStation.id !== parentStation.id)) {
               dispatch(setCurrentStation(parentStation))
               // Ensure station is expanded
               setExpandedKeys(prev => {
                   const key = `station-${parentStation!.id}`
                   if (prev.includes(key)) return prev
                   return [...prev, key]
               })
           }
       }
    } else if (type === 'device') {
       const device = data as Device
       let parentCabinet: Cabinet | null = null
       let parentRoom: Room | null = null
       let parentStation: Station | null = null
       
       // Search in treeData
       for (const stationNode of treeData) {
         if (stationNode.children) {
            for (const roomNode of stationNode.children) {
                if (roomNode.children) {
                    const cabinetNode = roomNode.children.find(c => c.data.id === device.cabinet_id)
                    if (cabinetNode) {
                        parentCabinet = cabinetNode.data as Cabinet
                        parentRoom = roomNode.data as Room
                        parentStation = stationNode.data as Station
                        break
                    }
                }
            }
         }
         if (parentCabinet) break
       }

       if (parentRoom) {
           if (!currentRoom || currentRoom.id !== parentRoom.id) {
               triggerSceneLoading()
               dispatch(setCurrentRoom(parentRoom))
           }
           if (parentStation && (!currentStation || currentStation.id !== parentStation.id)) {
               dispatch(setCurrentStation(parentStation))
               // Ensure station is expanded
               setExpandedKeys(prev => {
                   const key = `station-${parentStation!.id}`
                   if (prev.includes(key)) return prev
                   return [...prev, key]
               })
           }
           // Ensure room is expanded to show cabinets?
           // Maybe we should expand the room too so the user sees the cabinet/device in tree
           setExpandedKeys(prev => {
               const stationKey = `station-${parentStation!.id}`
               const roomKey = `room-${parentRoom!.id}`
               const cabinetKey = `cabinet-${parentCabinet!.id}`
               const newKeys = new Set(prev)
               newKeys.add(stationKey)
               newKeys.add(roomKey)
               newKeys.add(cabinetKey)
               return Array.from(newKeys)
           })
       }
    }
    
    setSelectedKeys(targetSelectedKeys)
    dispatch(setSelectedAsset(targetAsset as any))
  }

  const handleDelete = (type: string, id: string) => {
    AntModal.confirm({
        title: '确认删除?',
        icon: <ExclamationCircleOutlined />,
        content: '删除后无法恢复，且会级联删除下级资产。',
        rootClassName: 'tech-modal',
        onOk: async () => {
            try {
                if (type === 'station') {
                    await api.deleteStation(id)
                    if (currentStation?.id === id) dispatch(setCurrentStation(null))
                    if ((currentRoom as any)?.station_id === id) dispatch(setCurrentRoom(null))
                }
                else if (type === 'room') {
                    await api.deleteRoom(id)
                    if (currentRoom?.id === id) dispatch(setCurrentRoom(null))
                }
                else if (type === 'cabinet') await api.deleteCabinet(id)
                else if (type === 'device') await api.deleteDevice(id)
                
                if (selectedAsset?.type === type && (selectedAsset.data as any).id === id) {
                    dispatch(setSelectedAsset(null))
                    setSelectedKeys([])
                }

                message.success('删除成功')
                refreshTree()
            } catch (e) {
                console.error(e)
                message.error('删除失败')
            }
        }
    })
  }

  const onDrop: TreeProps['onDrop'] = async (info) => {
    const dropKey = info.node.key
    const dragKey = info.dragNode.key
    const dropPos = info.node.pos.split('-')
    const dropPosition = info.dropPosition - Number(dropPos[dropPos.length - 1])

    const loop = (
      data: TreeNode[],
      key: React.Key,
      callback: (item: TreeNode, index: number, arr: TreeNode[]) => void,
    ) => {
      for (let i = 0; i < data.length; i++) {
        if (data[i].key === key) {
          return callback(data[i], i, data)
        }
        if (data[i].children) {
          loop(data[i].children!, key, callback)
        }
      }
    }

    // Custom deep clone to preserve ReactNode (icons) which are lost in JSON.stringify
    const cloneTreeData = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.map(node => ({
            ...node,
            children: node.children ? cloneTreeData(node.children) : undefined
        }))
    }

    const data = cloneTreeData(treeData)

    // Helper to find parent
    const findParent = (nodes: TreeNode[], targetKey: React.Key): TreeNode | undefined => {
        for (const node of nodes) {
            if (node.children?.some(c => c.key === targetKey)) {
                return node
            }
            if (node.children) {
                const found = findParent(node.children, targetKey)
                if (found) return found
            }
        }
        return undefined
    }

    // Find old parent before removal
    const oldParent = findParent(data, dragKey)

    // Find dragObject
    let dragObj: TreeNode | undefined
    loop(data, dragKey, (item, index, arr) => {
      arr.splice(index, 1)
      dragObj = item
    })

    if (!dragObj) return

    // Update old parent isLeaf if it became empty
    if (oldParent && (!oldParent.children || oldParent.children.length === 0)) {
        oldParent.isLeaf = true
    }

    if (!info.dropToGap) {
      // Drop on the content
      loop(data, dropKey, (item) => {
        item.children = item.children || []
        item.children.push(dragObj!)
        item.isLeaf = false
      })
    } else {
        let ar: TreeNode[] = []
        let i: number = 0
        loop(data, dropKey, (_item, index, arr) => {
            ar = arr
            i = index
        })
        if (dropPosition === -1) {
            ar.splice(i, 0, dragObj!)
        } else {
            ar.splice(i + 1, 0, dragObj!)
        }
    }

    // Find parent of dragObj in new data to validate and update
    let newParent: TreeNode | undefined
    let newSiblings: TreeNode[] = []

    if (data.some((n: TreeNode) => n.key === dragObj!.key)) {
        newSiblings = data
    } else {
        newParent = findParent(data, dragObj!.key)
        if (newParent) {
            newSiblings = newParent.children || []
        }
    }

    // Validate Types
    const valid = (() => {
        if (!newParent) {
            return dragObj!.type === 'station'
        }
        if (newParent.type === 'station') return dragObj!.type === 'room'
        if (newParent.type === 'room') return dragObj!.type === 'cabinet'
        if (newParent.type === 'cabinet') return dragObj!.type === 'device'
        return false
    })()

    if (!valid) {
        message.error('无效的移动操作: 层级不匹配')
        return
    }

    setTreeData(data)

    try {
        const updates = newSiblings.map((node, index) => ({
            id: node.data.id,
            type: node.type,
            sort_order: index
        }))
        
        const newParentId = newParent?.data.id
        
        const promises = updates.map(u => {
            const isDragged = u.id === dragObj!.data.id
            const patch: any = { sort_order: u.sort_order }
            
            if (isDragged && newParentId) {
                if (u.type === 'room') patch.station_id = newParentId
                if (u.type === 'cabinet') patch.room_id = newParentId
                if (u.type === 'device') patch.cabinet_id = newParentId
            }

            if (u.type === 'station') return api.updateStation(u.id, patch)
            if (u.type === 'room') return api.updateRoom(u.id, patch)
            if (u.type === 'cabinet') return api.updateCabinet(u.id, patch)
            if (u.type === 'device') return api.updateDevice(u.id, patch)
        })
        
        await Promise.all(promises)
        message.success('移动成功')
        refreshTree()
    } catch (e) {
        console.error(e)
        message.error('移动失败')
        loadFullTree()
    }
  }

  const onExpand = (newExpandedKeys: React.Key[]) => {
    setExpandedKeys(newExpandedKeys)
    setAutoExpandParent(false)
  }

  const onChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { value } = e.target
    setSearchValue(value)
    setAutoExpandParent(true)
    if (value) {
        // Auto expand all nodes that match
        // This is complex to calculate exact keys, so we might just expand all or rely on antd's behavior if we filter
        // For visual highlight, we just keep current expansion or expand all
        // Let's simple expand all for now if search is present
        const getAllKeys = (nodes: TreeNode[]): string[] => {
            let keys: string[] = []
            nodes.forEach(node => {
                keys.push(node.key)
                if (node.children) {
                    keys = keys.concat(getAllKeys(node.children))
                }
            })
            return keys
        }
        setExpandedKeys(getAllKeys(treeData))
    }
  }

  const resetSearch = () => {
      setSearchValue('')
      setExpandedKeys([])
      setAutoExpandParent(false)
  }

  // Recursive loop to filter/highlight
  const loop = (data: TreeNode[]): TreeNode[] => {
    return data.map((item) => {
      const strTitle = item.title as string;
      const code = (item.data as any).code || '';
      const searchText = searchValue.toLowerCase();
      
      const matchName = strTitle.toLowerCase().indexOf(searchText);
      const matchCode = code.toLowerCase().indexOf(searchText);
      const isMatch = matchName > -1 || matchCode > -1;

      let title: React.ReactNode = strTitle;
      
      if (searchValue && isMatch) {
          if (matchName > -1) {
            const index = matchName;
            const beforeStr = strTitle.substring(0, index);
            const afterStr = strTitle.slice(index + searchValue.length);
            title = (
                <span>
                    {beforeStr}
                    <span className="text-tech-highlight">{strTitle.substr(index, searchValue.length)}</span>
                    {afterStr}
                </span>
            )
          } else {
             title = <span className="text-tech-highlight">{strTitle}</span>
          }
      }

      if (item.children) {
        return { ...item, title: title, children: loop(item.children), icon: item.icon };
      }

      return {
        ...item,
        title: title,
        icon: item.icon
      };
    });
  }

  const renderTitle = (node: TreeNode) => {
    const items: MenuProps['items'] = []
    
    if (node.type === 'station') {
        items.push({
            key: 'add',
            label: '新增机房',
            icon: <PlusOutlined />,
            onClick: ({ domEvent }) => {
                domEvent.stopPropagation()
                dispatch(setModalState({ open: true, type: 'room', mode: 'create', data: null, parentId: node.data.id }))
            }
        })
    } else if (node.type === 'room') {
        items.push({
            key: 'add',
            label: '新增机柜',
            icon: <PlusOutlined />,
            onClick: ({ domEvent }) => {
                domEvent.stopPropagation()
                dispatch(setModalState({ open: true, type: 'cabinet', mode: 'create', data: null, parentId: node.data.id }))
            }
        })
    } else if (node.type === 'cabinet') {
        items.push({
            key: 'add',
            label: '新增设备',
            icon: <PlusOutlined />,
            onClick: ({ domEvent }) => {
                domEvent.stopPropagation()
                dispatch(setModalState({ open: true, type: 'device', mode: 'create', data: null, parentId: node.data.id }))
            }
        })
    }

    items.push(
        {
            key: 'edit',
            label: '编辑',
            icon: <EditOutlined />,
            onClick: ({ domEvent }) => {
                domEvent.stopPropagation()
                dispatch(setModalState({ 
                    open: true, 
                    type: node.type, 
                    mode: 'edit', 
                    data: node.data,
                    parentId: node.type === 'room' ? (node.data as Room).station_id :
                              node.type === 'cabinet' ? (node.data as Cabinet).room_id :
                              node.type === 'device' ? (node.data as Device).cabinet_id : undefined
                }))
            }
        },
        {
            key: 'delete',
            label: '删除',
            icon: <DeleteOutlined />,
            danger: true,
            onClick: ({ domEvent }) => {
                domEvent.stopPropagation()
                handleDelete(node.type, node.data.id)
            }
        }
    )

    return (
        <Dropdown menu={{ items }} trigger={['contextMenu']}>
            <div className="w-full select-none">
                {node.title}
            </div>
        </Dropdown>
    )
  }

  // Filter tree data if search value exists to only show relevant branches?
  // Or just highlight? The requirement says "search result need highlight".
  // But usually users want to see only matches. 
  // Requirement: "Search logic changed to full tree match... Search results need highlight"
  // Let's just highlight for now as implemented in `loop`.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const displayedTreeData = useMemo(() => loop(treeData), [treeData, searchValue])

  return (
    <div className="flex flex-col h-full">
      <div className="mb-2 px-2 flex justify-between items-center border-b border-slate-700 pb-2">
         <span className="text-gray-400 text-xs">右键管理资产，支持拖拽操作</span>
         <Button 
           ref={addStationBtnRef}
           type="text" 
           icon={<PlusOutlined />} 
           className="text-white hover:text-primary" 
           onClick={() => dispatch(setModalState({ open: true, type: 'station', mode: 'create', data: null }))}
         >
           新增场站
         </Button>
      </div>
      <div className="px-2 mb-2 flex gap-1">
        <Input 
            placeholder="搜索资产..." 
            prefix={<SearchOutlined />} 
            onChange={onChange} 
            value={searchValue}
            className="bg-slate-800 border-slate-700 text-white placeholder-gray-500 flex-1"
        />
        {searchValue && (
            <Button icon={<ReloadOutlined />} onClick={resetSearch} type="text" className="text-gray-400" />
        )}
      </div>
      <div className="flex-1 overflow-auto text-white">
        {loading && treeData.length === 0 ? (
          <div className="flex justify-center p-4"><Spin /></div>
        ) : treeData.length === 0 ? (
          <EmptyState 
            description="当前暂无资产数据，请点击右上角「+新增场站」按钮创建"
            icon={<PlusSquareOutlined style={{ fontSize: 48 }} className="text-primary" />}
            onClick={() => {
                addStationBtnRef.current?.focus()
                dispatch(setModalState({ open: true, type: 'station', mode: 'create', data: null }))
            }}
            className="text-gray-400"
          />
        ) : (
          <Tree
            showLine
            showIcon
            draggable
            blockNode
            virtual={false}
            onDrop={onDrop}
            selectedKeys={selectedKeys}
            expandedKeys={expandedKeys}
            autoExpandParent={autoExpandParent}
            onExpand={onExpand}
            switcherIcon={<DownOutlined />}
            treeData={displayedTreeData}
            onSelect={onSelect}
            titleRender={(node) => renderTitle(node as unknown as TreeNode)}
            className="bg-transparent text-gray-300 hover:text-white"
          />
        )}
      </div>
    </div>
  )
}
