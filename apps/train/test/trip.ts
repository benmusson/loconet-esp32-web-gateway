/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainTrip } from '@loconet-web-gateway/api'

/**
 * A timetable trip for tests: Eastgate to Westbury, forward at regular pace with no extra laps
 * and no estimates, unless overridden.
 * @param overrides Fields to change.
 */
export function trip(overrides: Partial<TrainTrip> = {}): TrainTrip {
  return {
    from: 2,
    to: 4,
    direction: 'forward',
    pace: 'regular',
    laps: 0,
    departs_in_ms: null,
    arrives_in_ms: null,
    ...overrides,
  }
}
