/* SPDX-License-Identifier: GPL-3.0-or-later */
import { List, Row } from '@loconet-web-gateway/ui'

import RowIcon from '../../../../components/RowIcon'

/**
 * The way out to the Command Station, for running everything else on the layout.
 */
export default function AdvancedGroup() {
  return (
    <List
      header="Advanced"
      footer="The Command Station runs every train, switch and signal on the layout, beyond the Christmas train."
    >
      <Row
        leading={<RowIcon name="gauge" />}
        label="Command Station"
        href="/station/"
        accessory="chevron"
      />
    </List>
  )
}
