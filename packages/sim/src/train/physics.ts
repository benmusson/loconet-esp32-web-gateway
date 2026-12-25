/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Direction } from '@loconet-web-gateway/api'

const REFERENCE_SPEED = 40
const SECTION_LENGTHS = [
  0.8, 1.3, 0.7, 1.3, 1.0, 1.4, 1.6, 0.9, 1.1, 0.6, 1.2, 1.0,
]
const TAIL = 0.15

/** Where the train really is on the layout, whatever the gateway knows. */
export interface Physics {
  sections: number[]
  section: number
  progress: number
  direction: Direction
  entries: number
  msPerSection: number
  stuckAfter: number | null
  behind: number | null
}

/** The speed and direction the loco was last sent. */
export interface Motion {
  speed: number
  direction: Direction
}

/** What the train's detectors report as it moves. */
export interface Detectors {
  enter: (address: number) => void
  clear: (address: number) => void
}

/**
 * A train standing in one of the layout's sections, each with its own block detector.
 * @param sections The detectors' addresses in order round the loop.
 * @param section The index of the section it stands in.
 * @param msPerSection How long an average section takes at speed 40.
 * @param stuckAfter After how many section entries it stops making progress, or null.
 */
export const createPhysics = (
  sections: number[],
  section: number,
  msPerSection: number,
  stuckAfter: number | null
): Physics => ({
  sections,
  section,
  progress: 0.4,
  direction: 'forward',
  entries: 0,
  msPerSection,
  stuckAfter,
  behind: null,
})

const sectionLength = (section: number) =>
  SECTION_LENGTHS[section % SECTION_LENGTHS.length]

/**
 * The address of the section the train stands in.
 * @param physics Where the train is.
 */
export const sectionAddress = (physics: Physics) =>
  physics.sections[physics.section]

function step(physics: Physics, direction: Direction): number {
  const count = physics.sections.length
  return (physics.section + (direction === 'forward' ? 1 : count - 1)) % count
}

/**
 * Move the train on for the time that passed: its front enters the next section's detector when it gets there, and
 * the section behind reports clear once the last car has left it.
 * @param physics Where the train is.
 * @param motion What the loco was last sent, or null when it isn't moving.
 * @param elapsed Milliseconds since the last call.
 * @param detectors What to call as sections report.
 */
export function advancePhysics(
  physics: Physics,
  motion: Motion | null,
  elapsed: number,
  detectors: Detectors
): void {
  if (!motion || motion.speed === 0) return
  if (motion.direction !== physics.direction) {
    physics.direction = motion.direction
    physics.progress = 1 - physics.progress
  }
  if (physics.stuckAfter !== null && physics.entries >= physics.stuckAfter) {
    return
  }
  const sectionMs =
    REFERENCE_SPEED * physics.msPerSection * sectionLength(physics.section)
  physics.progress += (motion.speed * elapsed) / sectionMs
  if (physics.behind !== null && physics.progress >= TAIL) {
    detectors.clear(physics.sections[physics.behind])
    physics.behind = null
  }
  if (physics.progress < 1) return
  if (physics.behind !== null) detectors.clear(physics.sections[physics.behind])
  physics.behind = physics.section
  physics.section = step(physics, motion.direction)
  physics.progress = 0
  physics.entries++
  detectors.enter(sectionAddress(physics))
}
