/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Performance } from '@loconet-web-gateway/api'

/** A task's share of the time between two readings. */
export interface TaskShare {
  name: string
  share: number
}

/** One core's load and the tasks pinned to it, or the tasks free to run on either core. */
export interface CoreLoad {
  core: number
  load: number
  tasks: TaskShare[]
}

/** How busy the cores were between two readings. */
export interface CpuLoad {
  interval_us: number
  cores: CoreLoad[]
  either: TaskShare[]
}

const CORES = [0, 1]
const IDLE = /^IDLE\d$/

/**
 * Each core's load, 100% less its idle task's share, and each task's share of its core between two readings; tasks free
 * to run on either core are shared out of both cores' time together, since the gateway can't tell where they ran.
 * @param previous The earlier reading.
 * @param current The later reading.
 * @returns Null when the readings don't span any time, as after a restart.
 */
export default function cpuLoad(
  previous: Performance,
  current: Performance
): CpuLoad | null {
  const interval = current.uptime_us - previous.uptime_us
  if (interval <= 0) return null
  const before = new Map(previous.tasks.map((task) => [task.name, task]))
  const shares = current.tasks.map((task) => ({
    name: task.name,
    core: task.core,
    ran: Math.max(
      0,
      task.run_time_us -
        (before.get(task.name)?.run_time_us ?? task.run_time_us)
    ),
  }))
  const byShare = (a: TaskShare, b: TaskShare) => b.share - a.share
  const busy = shares.filter((task) => !IDLE.test(task.name))
  return {
    interval_us: interval,
    cores: CORES.map((core) => {
      const idle = shares.find((task) => task.name === `IDLE${core}`)
      return {
        core,
        load: Math.min(1, Math.max(0, 1 - (idle?.ran ?? interval) / interval)),
        tasks: busy
          .filter((task) => task.core === core)
          .map(({ name, ran }) => ({ name, share: ran / interval }))
          .sort(byShare),
      }
    }),
    either: busy
      .filter((task) => task.core === -1)
      .map(({ name, ran }) => ({
        name,
        share: ran / (interval * CORES.length),
      }))
      .sort(byShare),
  }
}
