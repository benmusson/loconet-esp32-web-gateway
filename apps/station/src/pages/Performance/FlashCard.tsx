/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'
import { Card } from '@loconet-web-gateway/ui'

import UsageBar from '../../components/UsageBar'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import formatPercent from '../../features/performance/utils/formatPercent'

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
      <ul className="usage-bars">
        <li>
          <UsageBar
            label={`App (${app.partition})`}
            used={app.used}
            total={app.size}
            value={`${formatKilobytes(app.used)} of ${formatKilobytes(app.size)} · ${formatPercent(app.used / app.size)}`}
          />
        </li>
        {nvs.map((partition) => (
          <li key={partition.partition}>
            <UsageBar
              label={`Settings (${partition.partition})`}
              used={partition.used_entries}
              total={partition.total_entries}
              value={`${partition.used_entries} of ${partition.total_entries} entries · ${formatPercent(partition.used_entries / partition.total_entries)}`}
              detail={`${partition.free_entries} free`}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}
