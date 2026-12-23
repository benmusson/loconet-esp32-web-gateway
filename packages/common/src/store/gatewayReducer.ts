/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  Event,
  LightsStatus,
  Message,
  Power,
  Sensor,
  Slot,
  Snapshot,
  Status,
  Switch,
  Throttle,
  TrainStatus,
} from '@loconet-web-gateway/api'
import type { ConnectionState } from '@loconet-web-gateway/ui'

export interface GatewayState {
  connection: ConnectionState
  snapshots: number
  clockOffset: number | null
  status: Status | null
  power: Power
  slots: Record<number, Slot>
  switches: Record<number, Switch>
  sensors: Record<number, Sensor>
  throttles: Record<number, Throttle>
  train: TrainStatus | null
  lights: LightsStatus | null
}

export type GatewayAction =
  | { type: 'connection'; state: ConnectionState }
  | { type: 'message'; message: Message; receivedAt: number }
  | { type: 'throttleResponse'; throttle: Throttle }
  | { type: 'trainResponse'; train: TrainStatus; receivedAt: number }
  | { type: 'lightsResponse'; lights: LightsStatus }

export const initialGatewayState: GatewayState = {
  connection: 'connecting',
  snapshots: 0,
  clockOffset: null,
  status: null,
  power: { state: 'unknown', updated_ms: null },
  slots: {},
  switches: {},
  sensors: {},
  throttles: {},
  train: null,
  lights: null,
}

function keyed<T>(items: T[], key: (item: T) => number): Record<number, T> {
  return Object.fromEntries(items.map((item) => [key(item), item]))
}

function withThrottle(
  throttles: Record<number, Throttle>,
  throttle: Throttle
): Record<number, Throttle> {
  if (throttle.state !== 'released') {
    return { ...throttles, [throttle.address]: throttle }
  }
  const { [throttle.address]: _released, ...rest } = throttles
  return rest
}

function applySnapshot<State extends GatewayState>(
  state: State,
  snapshot: Snapshot,
  receivedAt: number
): State {
  return {
    ...state,
    clockOffset: receivedAt - snapshot.ts,
    snapshots: state.snapshots + 1,
    status: snapshot.status,
    power: snapshot.power,
    slots: keyed(snapshot.slots, (slot) => slot.slot),
    switches: keyed(snapshot.switches, (item) => item.address),
    sensors: keyed(snapshot.sensors, (sensor) => sensor.address),
    throttles: keyed(
      snapshot.throttles.filter((throttle) => throttle.state !== 'released'),
      (throttle) => throttle.address
    ),
    train: snapshot.train,
    lights: snapshot.lights,
  }
}

function applyEvent<State extends GatewayState>(
  state: State,
  event: Event
): State {
  switch (event.type) {
    case 'packet':
    case 'transmit':
      return state
    case 'power':
      return { ...state, power: event.power }
    case 'slot':
      return {
        ...state,
        slots: { ...state.slots, [event.slot.slot]: event.slot },
      }
    case 'switch':
      return {
        ...state,
        switches: { ...state.switches, [event.switch.address]: event.switch },
      }
    case 'sensor':
      return {
        ...state,
        sensors: { ...state.sensors, [event.sensor.address]: event.sensor },
      }
    case 'throttle':
      return {
        ...state,
        throttles: withThrottle(state.throttles, event.throttle),
      }
    case 'train':
      return { ...state, train: event.train }
    case 'lights':
      return { ...state, lights: event.lights }
    case 'status':
      return { ...state, status: event.status }
  }
}

function applyThrottleResponse<State extends GatewayState>(
  state: State,
  throttle: Throttle
): State {
  const current = state.throttles[throttle.address]
  const outdated =
    throttle.state === 'requesting' &&
    (current?.state === 'claiming' || current?.state === 'in_use')
  if (outdated) return state
  return { ...state, throttles: withThrottle(state.throttles, throttle) }
}

/**
 * The gateway's live state after an action. A snapshot replaces everything and sets the clock
 * offset; events update one item; a throttle event with state `released` removes the throttle.
 * Responses to writes are applied too, except a late `requesting` throttle that events have
 * already moved on. State beyond `GatewayState` is kept as it is.
 * @param state The current state.
 * @param action What happened.
 */
export default function gatewayReducer<State extends GatewayState>(
  state: State,
  action: GatewayAction
): State {
  switch (action.type) {
    case 'connection':
      return { ...state, connection: action.state }
    case 'message':
      return action.message.type === 'snapshot'
        ? applySnapshot(state, action.message, action.receivedAt)
        : applyEvent(state, action.message)
    case 'throttleResponse':
      return applyThrottleResponse(state, action.throttle)
    case 'trainResponse':
      return { ...state, train: action.train }
    case 'lightsResponse':
      return { ...state, lights: action.lights }
  }
}
