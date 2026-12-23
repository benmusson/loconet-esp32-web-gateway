/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'

/** A performance reading for tests, with the given fields replaced. */
export default function reading(
  changes: Partial<Performance> = {}
): Performance {
  return {
    uptime_us: 10_000_000,
    heap: [
      {
        name: 'internal',
        total: 280_000,
        free: 120_000,
        min_free: 50_000,
        largest_block: 100_000,
      },
    ],
    holders: [
      { tag: 'village', current: 0, peak: 20_000 },
      { tag: 'lights', current: 5_000, peak: 9_000 },
    ],
    holder_overhead: 8,
    runtime_allocations: 0,
    broadcast_drops: 0,
    tasks: [
      {
        name: 'gateway',
        core: -1,
        stack_size: 7168,
        min_free_stack: 4464,
        run_time_us: 100_000,
      },
      {
        name: 'wifi',
        core: 0,
        stack_size: 0,
        min_free_stack: 2896,
        run_time_us: 50_000,
      },
      {
        name: 'IDLE0',
        core: 0,
        stack_size: 1536,
        min_free_stack: 924,
        run_time_us: 9_000_000,
      },
      {
        name: 'IDLE1',
        core: 1,
        stack_size: 1536,
        min_free_stack: 920,
        run_time_us: 9_500_000,
      },
    ],
    timings: [
      { name: 'gateway_tick', count: 1000, total_us: 30_000, max_us: 400 },
    ],
    app: { partition: 'ota_0', size: 4_194_304, used: 1_786_224 },
    nvs: [],
    ...changes,
  }
}
