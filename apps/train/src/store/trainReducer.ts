/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainStatus } from '@loconet-web-gateway/api'
import {
  type GatewayAction,
  type GatewayState,
  gatewayReducer,
  initialGatewayState,
} from '@loconet-web-gateway/common'

export interface ZoneEntry {
  zone: number
  at: number
}

export type Departure = ZoneEntry

export interface SpotReport {
  address: number
  at: number
}

export interface TrainAppState extends GatewayState {
  trainAt: number | null
  zoneEntries: ZoneEntry[]
  departure: Departure | null
  spotsSeen: SpotReport[]
  sectionsRunning: number[]
}

const SPOT_HISTORY = 64

export const ZONE_HISTORY = 24

export const initialTrainState: TrainAppState = {
  ...initialGatewayState,
  trainAt: null,
  zoneEntries: [],
  departure: null,
  spotsSeen: [],
  sectionsRunning: [],
}

function trainUpdate(
  action: GatewayAction
): { train: TrainStatus; at: number } | null {
  if (action.type === 'trainResponse') {
    return { train: action.train, at: action.receivedAt }
  }
  if (action.type !== 'message') return null
  const { message, receivedAt } = action
  if (message.type === 'train' || message.type === 'snapshot') {
    return { train: message.train, at: receivedAt }
  }
  return null
}

function withEntry(
  entries: ZoneEntry[],
  previous: TrainStatus | null,
  train: TrainStatus,
  at: number
): ZoneEntry[] {
  if (train.zone === null || train.zone === previous?.zone) return entries
  return [...entries, { zone: train.zone, at }].slice(-ZONE_HISTORY)
}

const STANDING: TrainStatus['state'][] = ['boarding', 'stopped', 'stalled']

const MOVING: TrainStatus['state'][] = ['locating', 'running', 'arriving']

function withSection(
  sections: number[],
  train: TrainStatus | null,
  address: number
): number[] {
  const moving = train !== null && MOVING.includes(train.state)
  return moving && !sections.includes(address)
    ? [...sections, address]
    : sections
}

function withDeparture(
  departure: Departure | null,
  previous: TrainStatus | null,
  train: TrainStatus,
  at: number
): Departure | null {
  if (train.zone === null) return null
  const stood = previous !== null && STANDING.includes(previous.state)
  if (
    stood &&
    !STANDING.includes(train.state) &&
    previous.zone === train.zone
  ) {
    return { zone: train.zone, at }
  }
  return departure?.zone === train.zone ? departure : null
}

/**
 * The Christmas Train app's state after an action: the gateway state from `gatewayReducer`, plus
 * when the train status last arrived (for local countdowns), when the train entered each zone
 * recently, when it last left a platform (for drawing it on the map), the recent track spots that saw a train
 * arrive (for learning the loop) and every section that saw it while it ran (for finding sections no place uses). A
 * snapshot starts the zone history again.
 * @param state The current state.
 * @param action What happened.
 */
export default function trainReducer(
  state: TrainAppState,
  action: GatewayAction
): TrainAppState {
  const next = gatewayReducer(state, action)
  if (action.type === 'message' && action.message.type === 'sensor') {
    const { sensor } = action.message
    if (sensor.state !== 'on') return next
    const seen = { address: sensor.address, at: sensor.updated_ms }
    return {
      ...next,
      spotsSeen: [...state.spotsSeen, seen].slice(-SPOT_HISTORY),
      sectionsRunning: withSection(
        state.sectionsRunning,
        state.train,
        sensor.address
      ),
    }
  }
  const update = trainUpdate(action)
  if (!update) return next
  const fresh = action.type === 'message' && action.message.type === 'snapshot'
  const entries = fresh ? [] : state.zoneEntries
  const previous = fresh ? null : state.train
  return {
    ...next,
    trainAt: update.at,
    departure: withDeparture(
      fresh ? null : state.departure,
      previous,
      update.train,
      update.at
    ),
    zoneEntries: withEntry(entries, previous, update.train, update.at),
  }
}
