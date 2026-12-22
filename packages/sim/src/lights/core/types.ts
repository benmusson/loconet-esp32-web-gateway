/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  LightsBoard,
  LightsLocation,
  LightsMoments,
  LightsWled,
  VillageLights,
} from '@loconet-web-gateway/api'

import type { MomentsClock, MomentsState } from './momentsStep.ts'

/** A segment's start, stop, grouping, spacing and offset. */
export const BOUNDS = 1
/** A segment's on or off. */
export const ON = 2
/** A segment's brightness, colour and effect. */
export const LOOK = 4
/** A segment the houses don't use, to delete. */
export const CLEAR = 8

/** The most a message to the board may hold, in bytes. */
export const MESSAGE_LIMIT = 1428
/** How often the gateway may send the board a message. */
export const MESSAGE_INTERVAL_MS = 100
/** How long a house flashes when it is found. */
export const FIND_MS = 3000
/** The board's fade for a change by hand, in tenths of a second. */
export const TRANSITION = 10
/** The segments to clear when the board hasn't said how many it has. */
export const DEFAULT_SEGMENT_LIMIT = 32

/** A building of the village with lights, by its id. */
export interface LightsHouse {
  building: number
  lights: VillageLights
}

/**
 * The board, the village's location and moments, and the lit buildings in order of their first LED, like the
 * firmware's LightsConfig: house i is segment i.
 */
export interface LightsSetup {
  wled: LightsWled
  location: LightsLocation | null
  moments: LightsMoments
  houses: LightsHouse[]
}

/**
 * The village lights as the gateway keeps them, like the firmware's lights component: the
 * settings, the switches, the board once connected, its effects and what still has to be sent.
 */
export interface Lights {
  config: LightsSetup
  villageOn: boolean
  housesOn: boolean[]
  connected: boolean
  board: LightsBoard | null
  effects: string[]
  pending: number[]
  fade: number[]
  findUntil: (number | null)[]
  partyEffect: (number | null)[]
  moments: MomentsState
  clock: MomentsClock
}
