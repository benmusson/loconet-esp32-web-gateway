/* SPDX-License-Identifier: GPL-3.0-or-later */

import { finish, start } from './commands.ts'
import { halt, isMoving, locate, run } from './motion.ts'
import { paceSpeed } from './route.ts'
import { activeDay } from './schedule.ts'
import { beginTimetable, depart, reachStop, stall } from './timetable.ts'
import type { Train, TrainLink, TrainOutput } from './types.ts'

function arrivingTimer(train: Train, now: number): void {
  if (train.zone === train.plan[0]?.to) reachStop(train, now)
  else stall(train)
}

const timerActions: Partial<
  Record<Train['state'], (train: Train, now: number) => void>
> = {
  locating: stall,
  running: stall,
  arriving: arrivingTimer,
  boarding: depart,
}

function tickTimers(train: Train, now: number): boolean {
  const action = timerActions[train.state]
  if (!action || train.learning || now < train.deadline_ms) return false
  action(train, now)
  return true
}

/**
 * Get going once the gateway holds the loco: by hand at the speed asked for, or on the timetable,
 * looking for the train at leisurely speed when its zone is unknown.
 * @param train The train.
 * @param now The gateway's clock.
 */
export function setOff(train: Train, now: number): void {
  if (train.mode !== 'timetable') {
    if (train.zone === null) locate(train, train.speed, now)
    else run(train, train.speed, now)
  } else if (train.zone === null) {
    train.direction = 'forward'
    locate(train, paceSpeed(train.config, 'leisurely'), now)
  } else beginTimetable(train, now)
}

function tickLink(
  train: Train,
  link: TrainLink,
  now: number,
  out: TrainOutput
): boolean {
  if (train.acquire_requested) {
    train.acquire_requested = false
    out.acquire = !link.held
    return false
  }
  const lost = train.was_held && !link.held && !link.acquiring
  train.was_held = link.held
  if (train.state === 'starting' && link.held) {
    setOff(train, now)
    return true
  }
  if (train.state === 'starting' && link.failed) {
    halt(train, 'stopped')
    train.message = 'no_control'
    return true
  }
  if (lost && (isMoving(train) || train.state === 'boarding')) {
    halt(train, 'stopped')
    train.message = 'taken_over'
    return true
  }
  return false
}

function tickDrive(train: Train, link: TrainLink, out: TrainOutput): void {
  if (!link.held) {
    train.sent = null
    return
  }
  const { sent } = train
  const differs =
    !sent ||
    sent.speed !== train.speed ||
    sent.direction !== train.direction ||
    sent.functions !== train.functions
  if (!differs) return
  train.sent = {
    speed: train.speed,
    direction: train.direction,
    functions: train.functions,
  }
  out.drive = { ...train.sent }
}

function tickSchedule(
  train: Train,
  minute: number | null,
  now: number
): boolean {
  const minuteChanged = minute !== train.minute
  train.minute = minute
  const known = train.config.schedule.enabled && minute !== null
  const active = known && activeDay(train.config.schedule, minute) !== null
  const starts =
    known && train.schedule_known && active && !train.schedule_active
  const stops =
    known && train.schedule_known && !active && train.schedule_active
  train.schedule_known = known
  train.schedule_active = active
  if (starts && train.state !== 'stalled') start(train)
  if (stops) finish(train, true, now)
  return minuteChanged || starts || stops
}

function tickRunningTime(train: Train, now: number): void {
  if (train.sent && train.sent.speed > 0 && train.last_tick_ms > 0) {
    train.running_ms += now - train.last_tick_ms
  }
  train.last_tick_ms = now
}

function tickPower(train: Train, link: TrainLink): boolean {
  const running =
    isMoving(train) || train.state === 'boarding' || train.state === 'starting'
  if (!link.power_off || !running) return false
  halt(train, 'stalled')
  train.message = 'power_off'
  train.finishing = false
  return true
}

/**
 * Advance timers and the schedule, and say what to send.
 * @param train The train.
 * @param now The gateway's clock.
 * @param minute The local minute of the week from Monday 00:00, or null before the clock is set.
 * @param link What the gateway's throttle for the train is doing.
 */
export function trainTick(
  train: Train,
  now: number,
  minute: number | null,
  link: TrainLink
): TrainOutput {
  const out: TrainOutput = { acquire: false, drive: null, changed: false }
  out.changed = tickPower(train, link) || out.changed
  tickRunningTime(train, now)
  out.changed = tickSchedule(train, minute, now) || out.changed
  out.changed = tickLink(train, link, now, out) || out.changed
  out.changed = tickTimers(train, now) || out.changed
  tickDrive(train, link, out)
  return out
}
