/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'

import LightsBoardGroup from '../../features/lights/components/LightsBoardGroup'
import useLightsDraft from '../../features/lights/hooks/useLightsDraft'
import useLightsSettings from '../../hooks/useLightsSettings'
import useTrain from '../../hooks/useTrain'
import DetailScreen from './DetailScreen'

/** The WLED Light Controller: whether it is in use, its address, the ones found on the network and how it is doing. */
export default function ControllerPage() {
  const loading = useLightsSettings()
  const board = useLightsDraft()
  const status = useTrain((state) => state.lights)
  const config = board.value
  return (
    <DetailScreen title="Light Controller">
      <ErrorText error={board.saveError ?? loading.error} />
      {config && (
        <LightsBoardGroup
          wled={config.wled}
          chosen={loading.data?.saved ?? false}
          status={status}
          saving={board.saving}
          onChange={(wled) => board.onChange({ ...config, wled })}
          onSaveAddress={(address) =>
            board.onSave({ ...config, wled: { ...config.wled, address } })
          }
        />
      )}
    </DetailScreen>
  )
}
