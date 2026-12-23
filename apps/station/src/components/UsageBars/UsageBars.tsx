/* SPDX-License-Identifier: GPL-3.0-or-later */
import UsageBar, { type UsageBarProps } from '../UsageBar'

/** One bar of a list, named so the list can tell it apart. */
export type UsageBarItem = UsageBarProps & { id: string }

export interface UsageBarsProps {
  bars: UsageBarItem[]
}

/** A list of usage bars, one under the other. */
export default function UsageBars({ bars }: UsageBarsProps) {
  return (
    <ul className="usage-bars">
      {bars.map(({ id, ...bar }) => (
        <li key={id}>
          <UsageBar {...bar} />
        </li>
      ))}
    </ul>
  )
}
