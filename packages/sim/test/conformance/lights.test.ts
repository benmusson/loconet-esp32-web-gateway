/* SPDX-License-Identifier: GPL-3.0-or-later */

import {
  type LightsBoard,
  LightsConfig,
  VillageLights,
} from '@loconet-web-gateway/api'
import { describe, expect, it } from 'vitest'

import {
  connectLights,
  createLights,
  disconnectLights,
  findHouse,
  houseIndex,
  type Lights,
  lightsStatus,
  partyHouse,
  switchHouse,
  switchVillage,
  tickMoments,
} from '../../src/lights/core/index.ts'
import { patched, vectors } from './vectors.ts'

interface Step {
  at?: number
  connect?: LightsBoard
  effects?: string[]
  disconnect?: true
  switch?: boolean
  building?: number
  find?: number
  party?: number
  clock?: {
    now_ms: number
    known: boolean
    day: number
    minute: number
    sunset?: number
    cloud_cover?: number
  }
  expect?: Record<string, unknown>
}

interface Scenario {
  name: string
  settings: unknown
  houses: { building: number; lights: unknown }[]
  seed: number
  steps: Step[]
}

type Answer = 'started' | 'missing' | 'not_connected'

function onHouse(
  lights: Lights,
  building: number,
  act: (index: number) => void
): Answer {
  const index = houseIndex(lights, building)
  if (index < 0) return 'missing'
  if (!lights.connected) return 'not_connected'
  act(index)
  return 'started'
}

function take(lights: Lights, step: Step, now: number): Answer | null {
  if (step.connect) connectLights(lights, step.connect, step.effects ?? [])
  else if (step.disconnect) disconnectLights(lights)
  else if (step.switch !== undefined && step.building !== undefined) {
    const index = houseIndex(lights, step.building)
    if (index >= 0) switchHouse(lights, index, step.switch)
  } else if (step.switch !== undefined) switchVillage(lights, step.switch)
  else if (step.find !== undefined) {
    return onHouse(lights, step.find, (index) => findHouse(lights, index, now))
  } else if (step.party !== undefined) {
    return onHouse(lights, step.party, (index) =>
      partyHouse(lights, index, now)
    )
  } else if (step.clock) {
    const { now_ms, known, day, minute, sunset, cloud_cover } = step.clock
    tickMoments(lights, {
      nowMs: now_ms,
      known,
      day,
      minute,
      sunset: sunset ?? null,
      cloudCover: cloud_cover ?? null,
    })
  }
  return null
}

describe('lights scenarios the firmware shares', () => {
  it.each(vectors<Scenario[]>('lights_scenarios.json'))(
    '$name',
    ({ settings, houses, seed, steps }) => {
      const config = patched<LightsConfig>(LightsConfig, settings)
      const lights = createLights(
        {
          wled: config.wled,
          location: config.location ?? null,
          moments: config.moments,
          houses: houses.map(({ building, lights: changes }) => ({
            building,
            lights: patched<VillageLights>(VillageLights, changes),
          })),
        },
        seed
      )
      let now = 0
      steps.forEach((step, index) => {
        now = step.at ?? now
        const answer = take(lights, step, now)
        if (!step.expect) return
        expect(
          { lights: lightsStatus(lights), ...(answer ? { answer } : {}) },
          `step ${index}`
        ).toMatchObject(step.expect)
      })
    }
  )
})
