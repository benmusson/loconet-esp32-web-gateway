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

export interface TrainAppState extends GatewayState {
  trainAt: number | null
  zoneEntries: ZoneEntry[]
}

export const ZONE_HISTORY = 24

export const initialTrainState: TrainAppState = {
  ...initialGatewayState,
  trainAt: null,
  zoneEntries: [],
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

/**
 * The Christmas Train app's state after an action: the gateway state from `gatewayReducer`, plus
 * when the train status last arrived (for local countdowns) and when the train entered each
 * zone recently (for estimating how long a zone takes). A snapshot starts the zone history again.
 * @param state The current state.
 * @param action What happened.
 */
export default function trainReducer(
  state: TrainAppState,
  action: GatewayAction
): TrainAppState {
  const next = gatewayReducer(state, action)
  const update = trainUpdate(action)
  if (!update) return next
  const fresh = action.type === 'message' && action.message.type === 'snapshot'
  const entries = fresh ? [] : state.zoneEntries
  return {
    ...next,
    trainAt: update.at,
    zoneEntries: withEntry(
      entries,
      fresh ? null : state.train,
      update.train,
      update.at
    ),
  }
}
