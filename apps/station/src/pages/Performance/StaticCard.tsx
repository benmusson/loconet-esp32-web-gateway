/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Card } from '@loconet-web-gateway/ui'

import memory from '../../../../../generated/memory.json'
import UsageBar from '../../components/UsageBar'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import formatPercent from '../../features/performance/utils/formatPercent'

const { dram, iram, archives, symbols } = memory

function RegionBar({
  label,
  region,
}: {
  label: string
  region: { used: number; total: number }
}) {
  return (
    <UsageBar
      label={label}
      used={region.used}
      total={region.total}
      value={`${formatKilobytes(region.used)} of ${formatKilobytes(region.total)} · ${formatPercent(region.used / region.total)}`}
    />
  )
}

/** The RAM the firmware takes before it runs, by library and by its largest variables, from the build. */
export default function StaticCard() {
  return (
    <Card
      title="Static RAM"
      description="Taken by the firmware before it runs, read from the build this page shipped with."
    >
      <ul className="usage-bars">
        <li>
          <RegionBar label="DRAM (.data and .bss)" region={dram} />
        </li>
        <li>
          <RegionBar label="IRAM (code)" region={iram} />
        </li>
      </ul>
      <h4 className="performance-subtitle">By library</h4>
      <ul className="usage-bars">
        {archives.map((archive) => (
          <li key={archive.name}>
            <UsageBar
              label={archive.name}
              used={archive.data + archive.bss}
              total={dram.used}
              value={`${formatKilobytes(archive.data + archive.bss)} DRAM · ${formatKilobytes(archive.iram)} IRAM`}
              detail={`.data ${formatKilobytes(archive.data)} · .bss ${formatKilobytes(archive.bss)}`}
            />
          </li>
        ))}
      </ul>
      <h4 className="performance-subtitle">Largest variables</h4>
      <ul className="usage-bars">
        {symbols.map((symbol) => (
          <li key={symbol.name}>
            <UsageBar
              label={<span className="mono">{symbol.name}</span>}
              used={symbol.size}
              total={dram.used}
              value={formatKilobytes(symbol.size)}
            />
          </li>
        ))}
      </ul>
    </Card>
  )
}
