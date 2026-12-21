/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'

import RowIcon from '../../../../components/RowIcon'
import settingsHash from '../../utils/settingsHash'

/**
 * The way to the test lap, which checks the layout sees the train at every saved place.
 */
export default function TestLapGroup() {
  return (
    <List footer="Run a test lap after setting the train on the track to check the layout sees it at every place.">
      <Row
        leading={<RowIcon name="play" />}
        label="Test lap"
        href={settingsHash('lap')}
        accessory="chevron"
      />
    </List>
  )
}
