/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Direction, TrainConfig } from '@loconet-web-gateway/api'

import { zoneAhead, zoneCount } from './core/index.ts'

const REFERENCE_SPEED = 40
const ZONE_LENGTHS = [0.8, 1.3, 0.7, 1.3, 1.0, 1.4, 1.6, 0.9]

/** Where the train really is on the layout, whatever the gateway knows. */
export interface Physics {
  zone: number
  progress: number
  direction: Direction
  entries: number
  msPerZone: number
  stuckAfter: number | null
}

/** The speed and direction the loco was last sent. */
export interface Motion {
  speed: number
  direction: Direction
}

/**
 * A train standing in a zone.
 * @param zone The zone it stands in.
 * @param msPerZone How long an average zone takes at speed 40.
 * @param stuckAfter After how many zone entries it stops making progress, or null.
 */
export const createPhysics = (
  zone: number,
  msPerZone: number,
  stuckAfter: number | null
): Physics => ({
  zone,
  progress: 0.4,
  direction: 'forward',
  entries: 0,
  msPerZone,
  stuckAfter,
})

const zoneLength = (zone: number) =>
  ZONE_LENGTHS[(zone - 1) % ZONE_LENGTHS.length]

/**
 * Move the train on for the time that passed, entering the next zone when it gets there.
 * @param physics Where the train is.
 * @param config The train's settings.
 * @param motion What the loco was last sent, or null when it isn't moving.
 * @param elapsed Milliseconds since the last call.
 * @param onEnter Called with the zone entered and the one left.
 */
export function advancePhysics(
  physics: Physics,
  config: TrainConfig,
  motion: Motion | null,
  elapsed: number,
  onEnter: (zone: number, previous: number) => void
): void {
  physics.zone = Math.min(physics.zone, zoneCount(config))
  if (!motion || motion.speed === 0) return
  if (motion.direction !== physics.direction) {
    physics.direction = motion.direction
    physics.progress = 1 - physics.progress
  }
  if (physics.stuckAfter !== null && physics.entries >= physics.stuckAfter) {
    return
  }
  const zoneMs = REFERENCE_SPEED * physics.msPerZone * zoneLength(physics.zone)
  physics.progress += (motion.speed * elapsed) / zoneMs
  if (physics.progress < 1) return
  const previous = physics.zone
  physics.zone = zoneAhead(config, previous, motion.direction) as number
  physics.progress = 0
  physics.entries++
  onEnter(physics.zone, previous)
}
