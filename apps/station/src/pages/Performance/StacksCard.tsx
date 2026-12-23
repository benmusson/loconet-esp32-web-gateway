/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TaskRun } from '@loconet-web-gateway/api'
import { Card } from '@loconet-web-gateway/ui'

import UsageBars, { type UsageBarItem } from '../../components/UsageBars'
import formatKilobytes from '../../features/performance/utils/formatKilobytes'
import usageText from '../../features/performance/utils/usageText'

const stackUsed = (task: TaskRun) => task.stack_size - task.min_free_stack

function stackBar(task: TaskRun): UsageBarItem {
  if (task.stack_size === 0) {
    return {
      id: task.name,
      label: task.name,
      used: 0,
      total: 1,
      value: `size unknown · ${formatKilobytes(task.min_free_stack)} never used`,
    }
  }
  const used = stackUsed(task)
  return {
    id: task.name,
    label: task.name,
    used,
    total: task.stack_size,
    value: usageText(used, task.stack_size),
    detail: `${formatKilobytes(task.min_free_stack)} never used`,
  }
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
      <UsageBars bars={sorted.map(stackBar)} />
    </Card>
  )
}
