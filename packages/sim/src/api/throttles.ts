/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Throttle } from '@loconet-web-gateway/api'

import { heldThrottle } from '../throttle.ts'
import { trainWorld } from '../train/index.ts'
import { broadcast } from '../webSocket.ts'
import type { Handlers } from './handlers.ts'
import { badRequest, notFound, reply } from './reply.ts'

const SLOT = 7
const ACQUIRE_DELAY_MS = 600

const held = new Map<number, Throttle>()

const sendThrottle = (throttle: Throttle) =>
  broadcast({ type: 'throttle', throttle })

const F8 = 8

const needsDccAddress = (functions: Record<string, boolean> = {}) =>
  Object.keys(functions).some((number) => Number(number) > F8)

const throttleFor = (address: number) =>
  held.get(address) ?? heldThrottle(address, SLOT)

/** Every throttle the gateway holds, the train's first. */
export const allThrottles = () => [
  ...[trainWorld.throttle()].filter((throttle) => throttle !== null),
  ...held.values(),
]

/** The throttles under `/api/throttles`. */
export const throttleHandlers = {
  listThrottles: () => reply(200, allThrottles()),
  acquireThrottle: ({ address }) => {
    const throttle = heldThrottle(address, SLOT)
    held.set(address, throttle)
    setTimeout(() => {
      const acquired = held.get(address)
      if (acquired) sendThrottle(acquired)
    }, ACQUIRE_DELAY_MS)
    return reply(202, { ...throttle, state: 'requesting', slot: null })
  },
  getThrottle: (address) => {
    const throttle = allThrottles().find((each) => each.address === address)
    return throttle
      ? reply(200, throttle)
      : notFound('The gateway holds no throttle for this loco')
  },
  driveThrottle: (address, change) => {
    if (address === 0 && needsDccAddress(change.functions)) {
      return badRequest('F9 to F28 need a DCC address; loco 0 has none')
    }
    const throttle = throttleFor(address)
    const functions = [...throttle.functions]
    for (const [number, on] of Object.entries(change.functions ?? {})) {
      functions[Number(number)] = on
    }
    const driven = {
      ...throttle,
      speed: change.speed ?? throttle.speed,
      direction: change.direction ?? throttle.direction,
      functions,
    }
    held.set(address, driven)
    sendThrottle(driven)
    return reply(202, driven)
  },
  releaseThrottle: (address) => {
    sendThrottle({ ...throttleFor(address), state: 'released' })
    held.delete(address)
    return reply(204)
  },
} satisfies Partial<Handlers>
