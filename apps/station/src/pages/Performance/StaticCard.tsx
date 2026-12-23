/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Card } from '@loconet-web-gateway/ui'

import memory from '../../../../../generated/memory.json'
import UsageBars, { type UsageBarItem } from '../../components/UsageBars'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import usageText from '../../features/performance/utils/usageText'

const { dram, iram, archives, symbols } = memory

function regionBar(
  label: string,
  region: { used: number; total: number }
): UsageBarItem {
  return {
    id: label,
    label,
    used: region.used,
    total: region.total,
    value: usageText(region.used, region.total),
  }
}

/** The RAM the firmware takes before it runs, by library and by its largest variables, from the build. */
export default function StaticCard() {
  return (
    <Card
      title="Static RAM"
      description="Taken by the firmware before it runs, read from the build this page shipped with."
    >
      <UsageBars
        bars={[
          regionBar('DRAM (.data and .bss)', dram),
          regionBar('IRAM (code)', iram),
        ]}
      />
      <h4 className="performance-subtitle">By library</h4>
      <UsageBars
        bars={archives.map((archive) => ({
          id: archive.name,
          label: archive.name,
          used: archive.data + archive.bss,
          total: dram.used,
          value: `${formatKilobytes(archive.data + archive.bss)} DRAM · ${formatKilobytes(archive.iram)} IRAM`,
          detail: `.data ${formatKilobytes(archive.data)} · .bss ${formatKilobytes(archive.bss)}`,
        }))}
      />
      <h4 className="performance-subtitle">Largest variables</h4>
      <UsageBars
        bars={symbols.map((symbol) => ({
          id: symbol.name,
          label: <span className="mono">{symbol.name}</span>,
          used: symbol.size,
          total: dram.used,
          value: formatKilobytes(symbol.size),
        }))}
      />
    </Card>
  )
}
