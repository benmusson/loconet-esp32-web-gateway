/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TaskRun } from '@loconet-web-gateway/api'
import { Card } from '@loconet-web-gateway/ui'

import UsageBar from '../../components/UsageBar'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import formatPercent from '../../features/performance/utils/formatPercent'

const stackUsed = (task: TaskRun) => task.stack_size - task.min_free_stack

function StackBar({ task }: { task: TaskRun }) {
  if (task.stack_size === 0) {
    return (
      <UsageBar
        label={task.name}
        used={0}
        total={1}
        value={`size unknown · ${formatKilobytes(task.min_free_stack)} never used`}
      />
    )
  }
  const used = stackUsed(task)
  return (
    <UsageBar
      label={task.name}
      used={used}
      total={task.stack_size}
      value={`${formatKilobytes(used)} of ${formatKilobytes(task.stack_size)} · ${formatPercent(used / task.stack_size)}`}
      detail={`${formatKilobytes(task.min_free_stack)} never used`}
    />
  )
}

/** Each task's stack: the most it has used out of what it was given, fullest first. */
export default function StacksCard({ tasks }: { tasks: TaskRun[] }) {
  const sorted = [...tasks].sort(
    (a, b) =>
      (b.stack_size > 0 ? stackUsed(b) / b.stack_size : -1) -
      (a.stack_size > 0 ? stackUsed(a) / a.stack_size : -1)
  )
  return (
    <Card
      title="Task stacks"
      description="The most each task has used since start, fullest first."
    >
      <ul className="usage-bars">
        {sorted.map((task) => (
          <li key={task.name}>
            <StackBar task={task} />
          </li>
        ))}
      </ul>
    </Card>
  )
}
