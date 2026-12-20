import type { TrainStatus } from '@loconet-gateway/api'
import {
  type GatewayAction,
  type GatewayState,
  gatewayReducer,
  initialGatewayState,
} from '@loconet-gateway/common'

export interface ZoneEntry {
  zone: number
  at: number
}

export interface Departure {
  zone: number
  at: number
}

export interface SpotReport {
  address: number
  at: number
}

export interface TrainAppState extends GatewayState {
  trainAt: number | null
  zoneEntries: ZoneEntry[]
  departure: Departure | null
  spotsSeen: SpotReport[]
}

export const SPOT_HISTORY = 64

export const ZONE_HISTORY = 24

export const initialTrainState: TrainAppState = {
  ...initialGatewayState,
  trainAt: null,
  zoneEntries: [],
  departure: null,
  spotsSeen: [],
}

function trainUpdate(
  action: GatewayAction
): { train: TrainStatus; at: number } | null {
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
  const next = [...entries, { zone: train.zone, at }]
  return next.length > ZONE_HISTORY ? next.slice(-ZONE_HISTORY) : next
}

const STANDING: TrainStatus['state'][] = ['boarding', 'stopped', 'stalled']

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
 * recently, when it last left a platform (for drawing it on the map) and the recent track spots that saw a train
 * arrive (for learning the loop). A snapshot starts the zone history again.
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
    const seen = [
      ...state.spotsSeen,
      { address: sensor.address, at: sensor.updated_ms },
    ]
    return {
      ...next,
      spotsSeen: seen.length > SPOT_HISTORY ? seen.slice(-SPOT_HISTORY) : seen,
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
