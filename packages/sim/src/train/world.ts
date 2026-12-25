/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Slot,
  Throttle,
  TrainConfig,
  TrainLearn,
  TrainSettings,
  TrainStatus,
} from '@loconet-web-gateway/api'
import type { Flags } from '../options.ts'
import { localWeekMinute } from '../time/timeZone.ts'
import {
  configure,
  createLearn,
  createTrain,
  drive,
  finish,
  learnReport,
  learnStart,
  learnTick,
  learnView,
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
import { advancePhysics, createPhysics, sectionAddress } from './physics.ts'
import { createSettings } from './settings.ts'

const MS_PER_SECTION = 7000
const FAST_MS_PER_SECTION = 2000
const STUCK_AFTER_ENTRIES = 4
const HOME_SECTION = 1
const HIDDEN_SECTION = 5
const STALLED_SECTION = 2
const SECTIONS = 8
const FRESH_SECTIONS = 12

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
  learn: () => TrainLearn
  learning: () => TrainLearn
  configure: (config: TrainConfig) => TrainSettings
  throttle: () => Throttle | null
  slot: () => Slot
}

const randomSeed = () => Math.floor(Math.random() * 2 ** 32)

const sectionsFor = (flags: Flags) =>
  Array.from(
    { length: flags('fresh') ? FRESH_SECTIONS : SECTIONS },
    (_, index) => index + 1
  )

/**
 * The simulated train: the firmware's state machine, a loco that moves when it is sent a speed and
 * block detectors that report it as it goes round. The layout has a detector for each of eight sections, numbered
 * from 1 like the village's zones, or twelve with `--fresh`, more than a new gateway's two zones know about.
 * @param options What it runs on.
 */
export function createTrainWorld(options: TrainWorldOptions): TrainWorld {
  const { flags, now, clock, powered, io } = options
  const store = createSettings(flags)
  const train = createTrain(store.config, options.seed ?? randomSeed())
  const learn = createLearn()
  const link: Link = { state: 'none', readyAt: 0 }
  const physics = createPhysics(
    sectionsFor(flags),
    flags('unknown')
      ? HIDDEN_SECTION
      : flags('stalled')
        ? STALLED_SECTION
        : HOME_SECTION,
    flags('fast') ? FAST_MS_PER_SECTION : MS_PER_SECTION,
    flags('stall-soon') ? STUCK_AFTER_ENTRIES : null
  )
  let last = now()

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

  function report(address: number, on: boolean) {
    io.sensor(address, on)
    apply(learnReport(train, learn, address, on, now()))
    apply(trainSensor(train, address, on, now()))
  }
  const detectors = {
    enter: (address: number) => report(address, true),
    clear: (address: number) => report(address, false),
  }

  function tick() {
    const at = now()
    if (updateLink(link, at)) io.throttle()
    const motion = link.state === 'held' && powered() ? train.sent : null
    advancePhysics(physics, motion, at - last, detectors)
    last = at
    apply(learnTick(train, learn, at))
    const date = clock()
    const minute =
      date === null
        ? null
        : localWeekMinute(train.config.schedule.time_zone, date)
    apply(trainTick(train, at, minute, linkView(link, !powered())))
  }

  if (!flags('unknown')) detectors.enter(sectionAddress(physics))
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
    learn: () => {
      apply(learnStart(train, learn, now()))
      return learnView(learn)
    },
    learning: () => learnView(learn),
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
