/* SPDX-License-Identifier: GPL-3.0-or-later */

import { power, sensors, setPower, switches, throwSwitch } from '../bus.ts'
import { trainWorld } from '../train/index.ts'
import type { Handlers } from './handlers.ts'
import { notFound, reply } from './reply.ts'

const SLOT_COUNT = 119

const notSeen = (what: string) =>
  notFound(`${what} hasn't been seen on the bus`)

/** Track power, slots, switches and sensors. */
export const layoutHandlers = {
  getPower: () => reply(200, power),
  setPower: ({ state }) => {
    setPower(state)
    return reply(202, power)
  },
  listSlots: () => reply(200, [trainWorld.slot()]),
  scanSlots: () => reply(202, { slots: SLOT_COUNT }),
  getSlot: (number) => {
    const slot = trainWorld.slot()
    return number === slot.slot ? reply(200, slot) : notSeen(`Slot ${number}`)
  },
  listSwitches: () => reply(200, [...switches.values()]),
  getSwitch: (address) => {
    const known = switches.get(address)
    return known ? reply(200, known) : notSeen(`Switch ${address}`)
  },
  setSwitch: (address, { direction }) => {
    throwSwitch(address, direction)
    return reply(202, { address, direction })
  },
  listSensors: () => reply(200, [...sensors.values()]),
} satisfies Partial<Handlers>
