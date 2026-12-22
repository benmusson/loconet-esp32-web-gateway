/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { useNavigate } from 'react-router'

import HousesGroup from '../../features/lights/components/HousesGroup'
import LightsBoardGroup from '../../features/lights/components/LightsBoardGroup'
import useLightsDraft from '../../features/lights/hooks/useLightsDraft'
import useVillageDraft from '../../features/village/hooks/useVillageDraft'
import useLightsSettings from '../../hooks/useLightsSettings'
import useTrain from '../../hooks/useTrain'
import DetailScreen from './DetailScreen'

/**
 * The village lights: the WLED board and the buildings with their own LEDs. Changes take effect at once; buildings
 * get lights in the village editor.
 */
export default function LightsPage() {
  const loading = useLightsSettings()
  const board = useLightsDraft()
  const village = useVillageDraft()
  const status = useTrain((state) => state.lights)
  const navigate = useNavigate()
  return (
    <DetailScreen title="Village lights">
      <ErrorText
        error={board.saveError ?? village.saveError ?? loading.error}
      />
      {board.value && (
        <LightsBoardGroup
          wled={board.value.wled}
          status={status}
          errors={board.errors}
          onChange={(wled) => board.onChange({ wled })}
        />
      )}
      {village.value && (
        <HousesGroup
          buildings={village.value.buildings}
          errors={village.errors}
          onArrange={navigate}
        />
      )}
    </DetailScreen>
  )
}
