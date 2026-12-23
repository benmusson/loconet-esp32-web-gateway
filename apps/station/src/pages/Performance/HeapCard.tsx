/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { HeapRegion } from '@loconet-web-gateway/api'
import { Card } from '@loconet-web-gateway/ui'

import UsageBars, { type UsageBarItem } from '../../components/UsageBars'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import usageText from '../../features/performance/utils/usageText'

const REGION_LABELS: Record<HeapRegion['name'], string> = {
  internal: 'Internal RAM',
  dma: 'DMA-capable',
  exec: 'Code-capable (IRAM)',
}

function regionBar(region: HeapRegion): UsageBarItem {
  const used = region.total - region.free
  const peak = region.total - region.min_free
  return {
    id: region.name,
    label: REGION_LABELS[region.name],
    used,
    total: region.total,
    value: usageText(used, region.total),
    mark: { at: peak, label: 'Most ever used' },
    stripe: { from: used, size: region.largest_block },
    detail: `${formatKilobytes(region.free)} free · lowest ever ${formatKilobytes(region.min_free)} (line) · largest block ${formatKilobytes(region.largest_block)} (stripes)`,
  }
}

/** The heap's regions: what is used, the most ever used and the largest free block. */
export default function HeapCard({ heap }: { heap: HeapRegion[] }) {
  return (
    <Card
      title="Heap"
      description="Used now, with a line at the most ever used and stripes as long as the largest free block."
    >
      <UsageBars bars={heap.map(regionBar)} />
    </Card>
  )
}
