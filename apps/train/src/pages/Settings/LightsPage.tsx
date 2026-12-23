/* SPDX-License-Identifier: GPL-3.0-or-later */
import { ErrorText } from '@loconet-web-gateway/common'
import { List, NavigationRow } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import HousesGroup from '../../features/lights/components/HousesGroup'
import skyText from '../../features/lights/utils/skyText'
import settingsPath from '../../features/settings/utils/settingsPath'
import useTrain from '../../hooks/useTrain'
import DetailScreen from './DetailScreen'
import { useSettingsContext } from './settingsContext'

/**
 * The village's lights: the way to the Light Controller while it can't be reached, the moments, and the buildings
 * with their own LEDs.
 */
export default function LightsPage() {
  const { lights: board, village } = useSettingsContext()
  const status = useTrain((state) => state.lights)
  const navigate = useNavigate()
  const unreachable = board.value?.wled.enabled && !status?.connected
  return (
    <DetailScreen title="Lights">
      <ErrorText error={board.saveError ?? village.saveError} />
      {unreachable && (
        <List>
          <NavigationRow
            label="Light Controller not connected"
            error="The buildings stay as they are until it is back."
            href={settingsPath('controller')}
          />
        </List>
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
