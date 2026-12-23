/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'
import { Card } from '@loconet-web-gateway/ui'

import UsageBar from '../../components/UsageBar'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import heapHolders from '../../features/performance/utils/heapHolders'

/** Who holds the used internal heap, largest first, each against the whole internal heap. */
export default function HoldersCard({
  performance,
}: {
  performance: Performance
}) {
  const internal = performance.heap.find((region) => region.name === 'internal')
  const total = internal?.total ?? 0
  const rows = heapHolders(performance)
  return (
    <Card
      title="Who holds the heap"
      description={`Bars are out of the ${formatKilobytes(total)} internal heap; the line is a holder's most at once. Each of the gateway's own blocks also carries ${performance.holder_overhead} bytes of bookkeeping.`}
    >
      <ul className="usage-bars">
        {rows.map((row) => (
          <li key={row.name}>
            <UsageBar
              label={row.name}
              used={row.current}
              total={total}
              value={
                row.peak === undefined
                  ? formatKilobytes(row.current)
                  : `${formatKilobytes(row.current)} · most ${formatKilobytes(row.peak)}`
              }
              mark={
                row.peak === undefined
                  ? undefined
                  : { at: row.peak, label: 'Most at once' }
              }
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}
