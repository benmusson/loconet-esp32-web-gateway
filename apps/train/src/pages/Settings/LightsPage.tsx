/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { List, NavigationRow } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import HousesGroup from '../../features/lights/components/HousesGroup'
import LightsBoardGroup from '../../features/lights/components/LightsBoardGroup'
import useLightsDraft from '../../features/lights/hooks/useLightsDraft'
import skyText from '../../features/lights/utils/skyText'
import settingsPath from '../../features/settings/utils/settingsPath'
import useVillageDraft from '../../features/village/hooks/useVillageDraft'
import useLightsSettings from '../../hooks/useLightsSettings'
import useTrain from '../../hooks/useTrain'
import DetailScreen from './DetailScreen'

/**
 * The village lights: the WLED Light Controller, the moments one step in, and the buildings with their own LEDs. Enable takes effect at once;
 * a new address waits for Save.
 */
export default function LightsPage() {
  const loading = useLightsSettings()
  const board = useLightsDraft()
  const village = useVillageDraft()
  const status = useTrain((state) => state.lights)
  const navigate = useNavigate()
  const wled = board.value?.wled
  return (
    <DetailScreen title="Village lights">
      <ErrorText
        error={board.saveError ?? village.saveError ?? loading.error}
      />
      {wled && (
        <LightsBoardGroup
          wled={wled}
          chosen={loading.data?.saved ?? false}
          status={status}
          saving={board.saving}
          onChange={(next) =>
            board.value && board.onChange({ ...board.value, wled: next })
          }
          onSaveAddress={(address) =>
            board.value &&
            board.onSave({ ...board.value, wled: { ...wled, address } })
          }
        />
      )}
      {board.value && status && (
        <List>
          <NavigationRow
            label="Moments"
            detail={skyText(status.sky, board.value.location !== null)}
            href={settingsPath('lights', 'moments')}
          />
        </List>
      )}
      {village.value && (
        <HousesGroup
          buildings={village.value.buildings}
          errors={village.errors}
          onAssign={() => navigate(settingsPath('lights', 'assign'))}
        />
      )}
    </DetailScreen>
  )
}
