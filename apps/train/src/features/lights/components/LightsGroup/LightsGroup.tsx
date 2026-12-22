/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'

import RowIcon from '../../../../components/RowIcon'
import useLightsSettings from '../../../../hooks/useLightsSettings'
import useTrain from '../../../../hooks/useTrain'
import settingsPath from '../../../settings/utils/settingsPath'
import lightsState from '../../utils/lightsState'

/**
 * The way in to the village lights: the Light Controller that runs the buildings' LEDs and which buildings have
 * lights, with how the controller is doing.
 */
export default function LightsGroup() {
  const enabled = useLightsSettings().data?.config.wled.enabled ?? false
  const status = useTrain((state) => state.lights)
  return (
    <List footer="The Light Controller and which buildings have lights.">
      <Row
        leading={<RowIcon name="house" />}
        label="Village lights"
        value={lightsState(enabled, status)}
        href={settingsPath('lights')}
        accessory="chevron"
      />
    </List>
  )
}
