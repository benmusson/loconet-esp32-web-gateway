/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainProblem } from '@loconet-web-gateway/api'

import stallText from '../stallText'

export interface ProblemContext {
  from: string | null
  to: string | null
  stalledFor: number | null
  address: number | null
  powerOn: boolean
}

export interface ProblemLook {
  title: string
  detail: string
  checkSensor: boolean
  turnOn: boolean
  restart: boolean
}

/**
 * What to say about the train's problem, and which way out to offer: turning power on, or checking
 * the sensor of the zone it did not reach (only for a stall).
 * @param problem The cause the gateway reports.
 * @param context Where the train is, how long it has waited and its loco address.
 */
export default function problemLook(
  problem: Exclude<TrainProblem, null>,
  context: ProblemContext
): ProblemLook {
  const loco = context.address === null ? 'the loco' : `loco ${context.address}`
  switch (problem) {
    case 'power_off':
      return context.powerOn
        ? {
            title: 'Power is back. Restart the train.',
            detail: 'It stopped when track power went off.',
            checkSensor: false,
            turnOn: false,
            restart: true,
          }
        : {
            title: 'Stopped because track power went off',
            detail: 'Turn power on, then restart the train.',
            checkSensor: false,
            turnOn: true,
            restart: true,
          }
    case 'stalled':
      return {
        title: stallText(context.from, context.to, context.stalledFor),
        detail: context.to
          ? `It did not reach ${context.to} in time. Check that its sensor reports when the train passes.`
          : 'It did not reach the next zone in time.',
        checkSensor: true,
        turnOn: false,
        restart: false,
      }
    case 'not_found':
      return {
        title: 'The train was not found',
        detail:
          'It ran forward at leisurely speed but no zone reported it. Check that it is on the track and the zone sensors report.',
        checkSensor: false,
        turnOn: false,
        restart: false,
      }
    case 'no_control':
      return {
        title: `The gateway could not take control of ${loco}`,
        detail: 'The command station refused it or has no free slot.',
        checkSensor: false,
        turnOn: false,
        restart: false,
      }
    case 'taken_over':
      return {
        title: `Another throttle took over ${loco}`,
        detail: 'Restart the train to take it back.',
        checkSensor: false,
        turnOn: false,
        restart: false,
      }
    case 'zone_skipped':
      return {
        title: 'A zone was skipped',
        detail:
          'Its sensor did not report as the train passed. The train keeps going.',
        checkSensor: true,
        turnOn: false,
        restart: false,
      }
  }
}
