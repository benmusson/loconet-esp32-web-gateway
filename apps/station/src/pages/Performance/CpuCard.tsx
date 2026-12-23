/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Card } from '@loconet-web-gateway/ui'

import UsageBar from '../../components/UsageBar'
import type {
  CpuLoad,
  TaskShare,
} from '../../features/performance/utils/cpuLoad'
import formatPercent from '../../features/performance/utils/formatPercent'
import type { LoadPoint } from '../../features/performance/utils/loadHistory'
import LoadHistory from './LoadHistory'

function ShareBars({ tasks }: { tasks: TaskShare[] }) {
  return (
    <ul className="usage-bars">
      {tasks.map((task) => (
        <li key={task.name}>
          <UsageBar
            label={task.name}
            used={task.share}
            total={1}
            value={formatPercent(task.share)}
          />
        </li>
      ))}
    </ul>
  )
}

/** Each core's load now and over the last few minutes, and the tasks that took it. */
export default function CpuCard({
  load,
  history,
}: {
  load: CpuLoad | null
  history: LoadPoint[]
}) {
  return (
    <Card
      title="CPU"
      description="Each core's load is 100% less the time its idle task ran, over the last two seconds."
    >
      {load ? (
        <div className="performance-cpu">
          {load.cores.map((core) => (
            <section key={core.core} className="performance-core">
              <UsageBar
                label={<strong>Core {core.core}</strong>}
                used={core.load}
                total={1}
                value={`${formatPercent(core.load)} busy`}
              />
              <LoadHistory history={history} core={core.core} />
              {core.tasks.length > 0 && <ShareBars tasks={core.tasks} />}
            </section>
          ))}
          <section className="performance-core">
            <h4 className="performance-subtitle">Either core</h4>
            <p className="usage-bar-detail">
              Tasks free to run on both cores, as a share of both cores' time.
            </p>
            <ShareBars tasks={load.either} />
          </section>
        </div>
      ) : (
        <p className="usage-bar-detail">Measuring over the next reading…</p>
      )}
    </Card>
  )
}
