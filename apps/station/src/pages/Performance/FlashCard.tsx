/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'
import { Card } from '@loconet-web-gateway/ui'

import UsageBars from '../../components/UsageBars'
import usageText from '../../features/performance/utils/usageText'

/** The running app's partition and each NVS partition's entries. */
export default function FlashCard({
  app,
  nvs,
}: Pick<Performance, 'app' | 'nvs'>) {
  return (
    <Card
      title="Flash"
      description="The running app against its partition, and the entries of each settings partition (32 bytes each)."
    >
      <UsageBars
        bars={[
          {
            id: 'app',
            label: `App (${app.partition})`,
            used: app.used,
            total: app.size,
            value: usageText(app.used, app.size),
          },
          ...nvs.map((partition) => ({
            id: partition.partition,
            label: `Settings (${partition.partition})`,
            used: partition.used_entries,
            total: partition.total_entries,
            value: usageText(partition.used_entries, partition.total_entries, {
              format: String,
              unit: ' entries',
            }),
            detail: `${partition.free_entries} free`,
          })),
        ]}
      />
    </Card>
  )
}
