/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

const Name = Type.String({ maxLength: 15 })
const Bytes = (description: string) => Type.Integer({ minimum: 0, description })

export const HeapRegion = Type.Object(
  {
    name: Type.Union(
      [Type.Literal('internal'), Type.Literal('dma'), Type.Literal('exec')],
      {
        description:
          'internal: all internal RAM for data; dma: the part DMA can reach; exec: RAM code can run from.',
      }
    ),
    total: Bytes('All the region’s heap.'),
    free: Bytes('Free now.'),
    min_free: Bytes('The least that has been free since start.'),
    largest_block: Bytes('The largest block free in one piece.'),
  },
  { $id: 'HeapRegion' }
)
export type HeapRegion = Static<typeof HeapRegion>

export const HeapHolder = Type.Object(
  {
    tag: Name,
    current: Bytes('Held now by the gateway’s own code under this tag.'),
    peak: Bytes('The most held at once since start.'),
  },
  { $id: 'HeapHolder' }
)
export type HeapHolder = Static<typeof HeapHolder>

export const TaskRun = Type.Object(
  {
    name: Name,
    core: Type.Integer({
      minimum: -1,
      maximum: 1,
      description: 'The core it runs on, or -1 for either.',
    }),
    stack_size: Bytes('Its stack, or 0 when the gateway doesn’t know it.'),
    min_free_stack: Bytes('The least of its stack it has had left.'),
    run_time_us: Type.Integer({
      minimum: 0,
      description:
        'Time it has run since start, in microseconds; shares come from the change between two reads.',
    }),
  },
  { $id: 'TaskRun' }
)
export type TaskRun = Static<typeof TaskRun>

export const WorkTiming = Type.Object(
  {
    name: Type.String({ maxLength: 23 }),
    count: Type.Integer({ minimum: 0, description: 'Runs since start.' }),
    total_us: Type.Integer({
      minimum: 0,
      description: 'Their time in all since start.',
    }),
    max_us: Type.Integer({
      minimum: 0,
      description: 'The longest run since the last read.',
    }),
  },
  { $id: 'WorkTiming' }
)
export type WorkTiming = Static<typeof WorkTiming>

export const NvsUsage = Type.Object(
  {
    partition: Name,
    used_entries: Type.Integer({ minimum: 0 }),
    free_entries: Type.Integer({ minimum: 0 }),
    total_entries: Type.Integer({ minimum: 0 }),
  },
  { $id: 'NvsUsage' }
)
export type NvsUsage = Static<typeof NvsUsage>

export const Performance = Type.Object(
  {
    uptime_us: Type.Integer({
      minimum: 0,
      description: 'The clock the tasks’ run times count on.',
    }),
    heap: Type.Array(HeapRegion, { maxItems: 3 }),
    holders: Type.Array(HeapHolder, {
      maxItems: 12,
      description:
        'The gateway’s own heap by what holds it; the rest of what is used belongs to ESP-IDF, Wi-Fi, lwIP and the task stacks.',
    }),
    holder_overhead: Bytes(
      'Bytes of bookkeeping each of the gateway’s own blocks carries, counted in no holder.'
    ),
    runtime_allocations: Type.Integer({
      minimum: 0,
      description:
        'Blocks the gateway’s own code took from the heap after boot finished. Its memory is static, so this stays 0.',
    }),
    broadcast_drops: Type.Integer({
      minimum: 0,
      description:
        'Events that found every broadcast slot waiting or were too long for one. Each makes every event stream reconnect and start again from a snapshot.',
    }),
    tasks: Type.Array(TaskRun, { maxItems: 24 }),
    timings: Type.Array(WorkTiming, { maxItems: 16 }),
    app: Type.Object({
      partition: Name,
      size: Bytes('The app partition.'),
      used: Bytes('The running app’s image.'),
    }),
    nvs: Type.Array(NvsUsage, { maxItems: 4 }),
  },
  {
    $id: 'Performance',
    description:
      'Where the gateway’s memory and time go. Costs a little to read, so read it only while it is shown.',
  }
)
export type Performance = Static<typeof Performance>
