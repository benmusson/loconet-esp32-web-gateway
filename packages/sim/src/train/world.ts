/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Slot,
  Throttle,
  TrainConfig,
  TrainSettings,
  TrainStatus,
} from '@loconet-web-gateway/api'

import {
  configure,
  createTrain,
  drive,
  finish,
  setOff,
  stall,
  start,
  stop,
  type TrainDriveOutput,
  type TrainDriveRequest,
  type TrainOutput,
  trainSensor,
  trainStatus,
  trainTick,
} from './core/index.ts'
import { acquireLink, type Link, linkView, updateLink } from './link.ts'
import { trainSlot, trainThrottle } from './loco.ts'
import { advancePhysics, createPhysics } from './physics.ts'
import { createSettings, type Flags } from './settings.ts'
import { localWeekMinute } from './timeZone.ts'

const MS_PER_ZONE = 7000
const FAST_MS_PER_ZONE = 2000
const STUCK_AFTER_ENTRIES = 4
const HOME_ZONE = 2
const HIDDEN_ZONE = 6
const STALLED_ZONE = 3

/** Where the train's world reports what happens on the bus and to the clients. */
export interface TrainWorldIo {
  sensor: (address: number, on: boolean) => void
  drive: (drive: TrainDriveOutput) => void
  throttle: () => void
  train: (status: TrainStatus) => void
}

/** What the train's world runs on. */
export interface TrainWorldOptions {
  flags: Flags
  now: () => number
  clock: () => Date | null
  powered: () => boolean
  io: TrainWorldIo
  seed?: number
}

/** The simulated train, its loco and the layout it runs on, driven by the firmware's train logic. */
export interface TrainWorld {
  tick: () => void
  status: () => TrainStatus
  settings: () => TrainSettings
  start: () => TrainStatus
  finish: () => TrainStatus
  stop: () => TrainStatus
  drive: (request: TrainDriveRequest) => TrainStatus
  configure: (config: TrainConfig) => TrainSettings
  throttle: () => Throttle | null
  slot: () => Slot
}

const randomSeed = () => Math.floor(Math.random() * 2 ** 32)

/**
 * The simulated train: the firmware's state machine, a loco that moves when it is sent a speed and
 * block detectors that report it as it goes round.
 * @param options What it runs on.
 */
export function createTrainWorld(options: TrainWorldOptions): TrainWorld {
  const { flags, now, clock, powered, io } = options
  const store = createSettings(flags)
  const train = createTrain(store.config, options.seed ?? randomSeed())
  const link: Link = { state: 'none', readyAt: 0 }
  const physics = createPhysics(
    flags('unknown')
      ? HIDDEN_ZONE
      : flags('stalled')
        ? STALLED_ZONE
        : HOME_ZONE,
    flags('fast') ? FAST_MS_PER_ZONE : MS_PER_ZONE,
    flags('stall-soon') ? STUCK_AFTER_ENTRIES : null
  )
  let last = now()

  const sensorOf = (zone: number) => train.config.zones[zone - 1].sensor
  const status = () => trainStatus(train, now())

  function apply(out: TrainOutput): TrainStatus {
    if (out.acquire) {
      acquireLink(link, now())
      io.throttle()
    }
    if (out.drive) io.drive(out.drive)
    if (out.changed) io.train(status())
    return status()
  }

  function enter(zone: number, previous: number | null) {
    io.sensor(sensorOf(zone), true)
    if (previous !== null) io.sensor(sensorOf(previous), false)
    apply(trainSensor(train, sensorOf(zone), true, now()))
  }

  function tick() {
    const at = now()
    if (updateLink(link, at)) io.throttle()
    const motion = link.state === 'held' && powered() ? train.sent : null
    advancePhysics(physics, train.config, motion, at - last, enter)
    last = at
    const date = clock()
    const minute =
      date === null
        ? null
        : localWeekMinute(train.config.schedule.time_zone, date)
    apply(trainTick(train, at, minute, linkView(link, !powered())))
  }

  if (!flags('unknown')) enter(physics.zone, null)
  if (flags('stalled')) {
    start(train)
    train.acquire_requested = false
    link.state = 'held'
    setOff(train, now())
    stall(train)
  }

  return {
    tick,
    status,
    settings: () => ({ saved: store.saved, config: train.config }),
    start: () => apply(start(train)),
    finish: () => apply(finish(train, true, now())),
    stop: () => apply(stop(train)),
    drive: (request) => apply(drive(train, request)),
    configure: (config) => {
      store.saved = true
      store.config = config
      apply(configure(train, config))
      return { saved: true, config }
    },
    throttle: () => trainThrottle(train.config.train.address, link, train.sent),
    slot: () =>
      trainSlot(train.config.train.address, train.sent, powered(), now()),
  }
}
