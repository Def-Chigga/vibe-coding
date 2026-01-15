import { useAppDispatch, useAppSelector } from '../../store/hooks'
import { closeModal, triggerSceneRefresh, setSelectedAsset } from '../../store/slices/appSlice'
import { StationModal } from './StationModal'
import { RoomModal } from './RoomModal'
import { CabinetModal } from './CabinetModal'
import { DeviceModal } from './DeviceModal'

export const GlobalModalContainer = () => {
    const dispatch = useAppDispatch()
    const { open, type, mode, data, parentId } = useAppSelector(state => state.app.modal)
    const selectedAsset = useAppSelector(state => state.app.selectedAsset)

    const handleCancel = () => {
        dispatch(closeModal())
    }

    const handleSuccess = (updatedData?: any) => {
        dispatch(closeModal())
        dispatch(triggerSceneRefresh())

        if (mode === 'edit' && updatedData && type) {
            // Check if the edited asset is the currently selected asset
            if (selectedAsset && selectedAsset.type === type && (selectedAsset.data as any).id === updatedData.id) {
                dispatch(setSelectedAsset({
                    type: type,
                    data: updatedData
                }))
            }
        }
    }

    return (
        <>
            {type === 'station' && (
                <StationModal 
                    open={open} 
                    mode={mode} 
                    initialValues={data} 
                    onCancel={handleCancel} 
                    onSuccess={handleSuccess} 
                />
            )}
            {type === 'room' && (
                <RoomModal 
                    open={open} 
                    mode={mode} 
                    initialValues={data} 
                    stationId={parentId}
                    onCancel={handleCancel} 
                    onSuccess={handleSuccess} 
                />
            )}
            {type === 'cabinet' && (
                <CabinetModal 
                    open={open} 
                    mode={mode} 
                    initialValues={data} 
                    roomId={parentId}
                    onCancel={handleCancel} 
                    onSuccess={handleSuccess} 
                />
            )}
            {type === 'device' && (
                <DeviceModal 
                    open={open} 
                    mode={mode} 
                    initialValues={data} 
                    cabinetId={parentId}
                    onCancel={handleCancel} 
                    onSuccess={handleSuccess} 
                />
            )}
        </>
    )
}
