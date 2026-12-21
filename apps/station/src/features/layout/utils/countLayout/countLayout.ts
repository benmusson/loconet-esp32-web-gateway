/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { Sensor, Slot, Switch } from '@loconet-web-gateway/api'

export interface LayoutCounts {
  switches: number
  thrown: number
  sensors: number
  sensorsOn: number
  slotsSeen: number
  slotsInUse: number
}

/**
 * How many switches, sensors and slots the bus has reported, and how many are thrown, on or in use.
 * @param switches Switches by address.
 * @param sensors Sensors by address.
 * @param slots Slots by number.
 */
export default function countLayout(
  switches: Record<number, Switch>,
  sensors: Record<number, Sensor>,
  slots: Record<number, Slot>
): LayoutCounts {
  const switchList = Object.values(switches)
  const sensorList = Object.values(sensors)
  const slotList = Object.values(slots)
  return {
    switches: switchList.length,
    thrown: switchList.filter((item) => item.direction === 'thrown').length,
    sensors: sensorList.length,
    sensorsOn: sensorList.filter((sensor) => sensor.state === 'on').length,
    slotsSeen: slotList.filter((slot) => slot.status.activity !== 'free')
      .length,
    slotsInUse: slotList.filter((slot) => slot.status.activity === 'in_use')
      .length,
  }
}
