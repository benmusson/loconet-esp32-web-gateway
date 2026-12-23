/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Direction } from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import {
  createLearn,
  createTrain,
  drive,
  finish,
  learnReport,
  learnStart,
  learnTick,
  learnView,
  start,
  stop,
  type Train,
  type TrainLearn,
  trainSensor,
  trainStatus,
  trainTick,
} from '../../src/train/core/index.ts'
import { trainConfig, vectors } from './vectors.ts'

interface Step {
  at?: number
  sensor?: number
  on?: boolean
  tick?: { minute: number | null; link?: Record<string, boolean> }
  start?: true
  stop?: true
  finish?: { lights_off?: boolean }
  drive?: {
    speed?: number
    direction?: Direction
    functions?: Record<string, boolean>
  }
  learn?: true
  expect?: Record<string, unknown>
}

interface Scenario {
  name: string
  config: unknown
  seed: number
  steps: Step[]
}

interface World {
  train: Train
  learn: TrainLearn
  now: number
}

const link = (given: Record<string, boolean> = {}) => ({
  held: given.held ?? true,
  acquiring: given.acquiring ?? false,
  failed: given.failed ?? false,
  power_off: given.power_off ?? false,
})

function take(world: World, step: Step): void {
  const { train, learn } = world
  world.now = step.at ?? world.now
  const now = world.now
  if (step.sensor !== undefined) {
    const on = step.on ?? true
    learnReport(train, learn, step.sensor, on, now)
    trainSensor(train, step.sensor, on, now)
  } else if (step.tick) {
    learnTick(train, learn, now)
    trainTick(train, now, step.tick.minute, link(step.tick.link))
  } else if (step.start) start(train)
  else if (step.stop) stop(train)
  else if (step.finish) finish(train, step.finish.lights_off ?? false, now)
  else if (step.drive) drive(train, step.drive)
  else if (step.learn) learnStart(train, learn, now)
}

describe('train scenarios the firmware shares', () => {
  it.each(vectors<Scenario[]>('train_scenarios.json'))(
    '$name',
    ({ config, seed, steps }) => {
      const world: World = {
        train: createTrain(trainConfig(config), seed),
        learn: createLearn(),
        now: 0,
      }
      steps.forEach((step, index) => {
        take(world, step)
        if (!step.expect) return
        const actual = {
          train: trainStatus(world.train, world.now),
          learn: learnView(world.learn),
        }
        expect(actual, `step ${index}`).toMatchObject(step.expect)
      })
    }
  )
})
