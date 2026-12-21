/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'

import RowIcon from '../../../../components/RowIcon'
import useGatewayClock from '../../hooks/useGatewayClock'
import clockReading from '../../utils/clockReading'
import settingsPath from '../../utils/settingsPath'

/**
 * The gateway's clock, and the way out to the Command Station, for running everything else on
 * the layout.
 */
export default function AdvancedGroup() {
  const clock = useGatewayClock().data
  return (
    <List
      header="Advanced"
      footer="The Command Station runs every train, switch and signal on the layout, beyond the Christmas train."
    >
      <Row
        leading={<RowIcon name="clock" />}
        label="Clock"
        value={clock ? clockReading(clock).time : undefined}
        href={settingsPath('clock')}
        accessory="chevron"
      />
      <Row
        leading={<RowIcon name="gauge" />}
        label="Command Station"
        href="/station/"
        reloadDocument
        accessory="chevron"
      />
    </List>
  )
}
