/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { ClockSource, TimeSettings } from '@loconet-web-gateway/api'
import { TimeSettings as TimeSettingsSchema } from '@loconet-web-gateway/api'
import { Value } from '@sinclair/typebox/value'

import { systemTime } from './clock.ts'
import { hasFlag } from './options.ts'

/** The gateway's wall clock: set by a network time server or by hand, or not yet. */
export interface WallClock {
  date: () => Date | null
  source: () => ClockSource
  settings: () => TimeSettings
  set: (unixMs: number) => void
  configure: (settings: TimeSettings) => void
}

/**
 * A wall clock that follows this computer's, shifted when set by hand. Network time sets it at
 * once when the simulated gateway is online, and never when it is offline.
 * @param online Whether a network time server can be reached.
 * @param system This computer's clock in milliseconds since 1970.
 */
export function createWallClock(
  online: boolean,
  system: () => number = Date.now
): WallClock {
  let settings: TimeSettings = Value.Create(TimeSettingsSchema)
  let source: ClockSource = online ? 'network' : 'unset'
  let offsetMs = 0
  return {
    date: () => (source === 'unset' ? null : new Date(system() + offsetMs)),
    source: () => source,
    settings: () => settings,
    set: (unixMs) => {
      offsetMs = unixMs - system()
      source = 'manual'
    },
    configure: (next) => {
      settings = next
      if (!next.network || !online) return
      offsetMs = 0
      source = 'network'
    },
  }
}

/** The simulated gateway's clock, offline with `--offline` as on its own access point. */
export const wallClock = createWallClock(!hasFlag('offline'), systemTime)
