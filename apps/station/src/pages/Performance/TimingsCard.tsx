/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Card, Table } from '@loconet-web-gateway/ui'

import formatMicroseconds from '../../features/performance/utils/formatMicroseconds'
import formatPercent from '../../features/performance/utils/formatPercent'
import type { WorkRate } from '../../features/performance/utils/workRates'
import humanize from '../../utils/humanize'

/** The gateway's own timed work over the last two seconds, busiest first. */
export default function TimingsCard({ rates }: { rates: WorkRate[] }) {
  return (
    <Card
      title="Timed work"
      description="The gateway's own work over the last two seconds: how often it ran, its average and longest run, and the share of one core it took."
    >
      <Table
        compact
        aria-label="Timed work"
        head={
          <>
            <th>Work</th>
            <th data-align="end">Runs</th>
            <th data-align="end">Average</th>
            <th data-align="end">Longest</th>
            <th data-align="end">Core time</th>
          </>
        }
      >
        {rates.map((rate) => (
          <tr key={rate.name}>
            <td data-wrap>{humanize(rate.name)}</td>
            <td data-align="end">{rate.count.toLocaleString()}</td>
            <td data-align="end">
              {rate.count > 0 ? formatMicroseconds(rate.average_us) : '–'}
            </td>
            <td data-align="end">
              {rate.max_us > 0 ? formatMicroseconds(rate.max_us) : '–'}
            </td>
            <td data-align="end">{formatPercent(rate.busy)}</td>
          </tr>
        ))}
      </Table>
    </Card>
  )
}
