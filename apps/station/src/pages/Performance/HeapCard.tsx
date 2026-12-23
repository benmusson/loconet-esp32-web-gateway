/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { HeapRegion } from '@loconet-web-gateway/api'
import { Card } from '@loconet-web-gateway/ui'

import UsageBar from '../../components/UsageBar'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import formatPercent from '../../features/performance/utils/formatPercent'

const REGION_LABELS: Record<HeapRegion['name'], string> = {
  internal: 'Internal RAM',
  dma: 'DMA-capable',
  exec: 'Code-capable (IRAM)',
}

function RegionBar({ region }: { region: HeapRegion }) {
  const used = region.total - region.free
  const peak = region.total - region.min_free
  return (
    <li>
      <UsageBar
        label={REGION_LABELS[region.name]}
        used={used}
        total={region.total}
        value={`${formatKilobytes(used)} of ${formatKilobytes(region.total)} · ${formatPercent(used / region.total)}`}
        mark={{ at: peak, label: 'Most ever used' }}
        stripe={{ from: used, size: region.largest_block }}
        detail={`${formatKilobytes(region.free)} free · lowest ever ${formatKilobytes(region.min_free)} (line) · largest block ${formatKilobytes(region.largest_block)} (stripes)`}
      />
    </li>
  )
}

/** The heap's regions: what is used, the most ever used and the largest free block. */
export default function HeapCard({ heap }: { heap: HeapRegion[] }) {
  return (
    <Card
      title="Heap"
      description="Used now, with a line at the most ever used and stripes as long as the largest free block."
    >
      <ul className="usage-bars">
        {heap.map((region) => (
          <RegionBar key={region.name} region={region} />
        ))}
      </ul>
    </Card>
  )
}
