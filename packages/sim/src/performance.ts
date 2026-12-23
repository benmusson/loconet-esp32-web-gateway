/* SPDX-License-Identifier: GPL-3.0-or-later */

import { now } from './clock.ts'

interface SimTask {
  name: string
  core: number
  stack_size: number
  min_free_stack: number
  load: number
}

interface SimWork {
  name: string
  per_second: number
  average_us: number
  max_us: number
}

const TASKS: SimTask[] = [
  {
    name: 'gateway',
    core: -1,
    stack_size: 7168,
    min_free_stack: 4464,
    load: 0.031,
  },
  {
    name: 'httpd',
    core: -1,
    stack_size: 8192,
    min_free_stack: 4540,
    load: 0.012,
  },
  {
    name: 'wifi',
    core: 0,
    stack_size: 0,
    min_free_stack: 2896,
    load: 0.024,
  },
  {
    name: 'tiT',
    core: -1,
    stack_size: 3072,
    min_free_stack: 1908,
    load: 0.009,
  },
  {
    name: 'outbound_http',
    core: -1,
    stack_size: 5120,
    min_free_stack: 2396,
    load: 0.004,
  },
  {
    name: 'leds',
    core: -1,
    stack_size: 3072,
    min_free_stack: 2040,
    load: 0.002,
  },
  {
    name: 'mdns',
    core: 0,
    stack_size: 4096,
    min_free_stack: 2204,
    load: 0.001,
  },
  {
    name: 'sys_evt',
    core: 0,
    stack_size: 3072,
    min_free_stack: 1964,
    load: 0.001,
  },
  {
    name: 'esp_timer',
    core: 0,
    stack_size: 3584,
    min_free_stack: 1860,
    load: 0.003,
  },
  { name: 'ipc0', core: 0, stack_size: 1024, min_free_stack: 364, load: 0 },
  { name: 'ipc1', core: 1, stack_size: 1024, min_free_stack: 500, load: 0 },
  { name: 'main', core: 0, stack_size: 3584, min_free_stack: 1532, load: 0 },
]

const WORK: SimWork[] = [
  { name: 'gateway_tick', per_second: 100, average_us: 31, max_us: 420 },
  { name: 'loconet_message', per_second: 6, average_us: 88, max_us: 640 },
  { name: 'http_train', per_second: 0.2, average_us: 2400, max_us: 9100 },
  { name: 'http_layout', per_second: 0.1, average_us: 1800, max_us: 5200 },
  { name: 'http_lights', per_second: 0.1, average_us: 2100, max_us: 6400 },
  { name: 'http_village', per_second: 0.05, average_us: 14800, max_us: 61000 },
  { name: 'http_system', per_second: 0.7, average_us: 3900, max_us: 12500 },
  { name: 'http_assets', per_second: 0.02, average_us: 52000, max_us: 180000 },
  {
    name: 'village_save',
    per_second: 0.001,
    average_us: 92000,
    max_us: 140000,
  },
  { name: 'lights_apply', per_second: 0.01, average_us: 1300, max_us: 2900 },
  { name: 'event_broadcast', per_second: 1.4, average_us: 620, max_us: 3100 },
]

const HOLDERS = [
  { tag: 'village', current: 0, peak: 21448 },
  { tag: 'train', current: 0, peak: 2904 },
  { tag: 'lights', current: 5128, peak: 14336 },
  { tag: 'events', current: 1536, peak: 9472 },
  { tag: 'http', current: 0, peak: 12800 },
  { tag: 'store', current: 0, peak: 6400 },
  { tag: 'weather', current: 0, peak: 4096 },
  { tag: 'system', current: 0, peak: 8192 },
]

const wobble = (seconds: number, phase: number) =>
  1 + 0.35 * Math.sin(seconds / 7 + phase)

function runTime(load: number, seconds: number, phase: number) {
  return Math.round(load * 1e6 * (seconds + 2 * Math.sin(seconds / 7 + phase)))
}

function tasks(seconds: number) {
  const busy = TASKS.map((task, index) => ({
    name: task.name,
    core: task.core,
    stack_size: task.stack_size,
    min_free_stack: task.min_free_stack,
    run_time_us: runTime(task.load, seconds, index),
  }))
  const idle = (core: number) =>
    TASKS.filter((task) => task.core === core || task.core === -1).reduce(
      (left, task) => left - (task.core === -1 ? task.load / 2 : task.load),
      1
    )
  return [
    ...busy,
    ...[0, 1].map((core) => ({
      name: `IDLE${core}`,
      core,
      stack_size: 1536,
      min_free_stack: core === 0 ? 924 : 920,
      run_time_us: Math.round(idle(core) * 1e6 * seconds),
    })),
  ]
}

const counted = new Map<string, number>()

function timings(seconds: number) {
  return WORK.map((work, index) => {
    const count = Math.floor(work.per_second * seconds)
    const ran = count > (counted.get(work.name) ?? 0)
    counted.set(work.name, count)
    return {
      name: work.name,
      count,
      total_us: Math.round(count * work.average_us),
      max_us: ran ? Math.round(work.max_us * wobble(seconds, index)) : 0,
    }
  })
}

/** Where a gateway's memory and time go, as `GET /api/system/performance` reports them, with plausible numbers. */
export function performance() {
  const uptime_us = (now() + 3_600_000) * 1000
  const seconds = uptime_us / 1e6
  return {
    uptime_us,
    heap: [
      {
        name: 'internal',
        total: 283_412,
        free: 119_296,
        min_free: 47_820,
        largest_block: 104_448,
      },
      {
        name: 'dma',
        total: 251_604,
        free: 98_732,
        min_free: 31_120,
        largest_block: 81_920,
      },
      {
        name: 'exec',
        total: 25_760,
        free: 24_096,
        min_free: 24_096,
        largest_block: 24_064,
      },
    ],
    holders: HOLDERS,
    holder_overhead: 8,
    runtime_allocations: 0,
    broadcast_drops: 0,
    tasks: tasks(seconds),
    timings: timings(seconds),
    app: { partition: 'ota_0', size: 4_194_304, used: 1_786_224 },
    nvs: [
      {
        partition: 'nvs',
        used_entries: 214,
        free_entries: 290,
        total_entries: 504,
      },
      {
        partition: 'village',
        used_entries: 336,
        free_entries: 1680,
        total_entries: 2016,
      },
    ],
  }
}
