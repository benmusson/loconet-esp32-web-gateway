/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'

/** Bytes of the internal heap one holder has now, with the most it has had where that is known. */
export interface HeapHolderRow {
  name: string
  current: number
  peak?: number
}

const TASK_STACKS = 'task stacks'
const SYSTEM = 'ESP-IDF and system'

/**
 * Who holds the used internal heap, largest first: the gateway's own tags, the stacks of the tasks whose size is known,
 * and ESP-IDF, Wi-Fi, lwIP and everything else as the remainder.
 * @param performance A reading.
 */
export default function heapHolders(performance: Performance): HeapHolderRow[] {
  const internal = performance.heap.find((region) => region.name === 'internal')
  const used = internal ? internal.total - internal.free : 0
  const ours: HeapHolderRow[] = performance.holders.map(
    ({ tag, current, peak }) => ({
      name: tag,
      current,
      peak,
    })
  )
  const stacks = performance.tasks.reduce(
    (sum, task) => sum + task.stack_size,
    0
  )
  const held = ours.reduce((sum, holder) => sum + holder.current, 0)
  const rows: HeapHolderRow[] = [
    ...ours,
    { name: TASK_STACKS, current: stacks },
    { name: SYSTEM, current: Math.max(0, used - held - stacks) },
  ]
  return rows.sort(
    (a, b) => b.current - a.current || (b.peak ?? 0) - (a.peak ?? 0)
  )
}
