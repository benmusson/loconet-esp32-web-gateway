// Shapes returned by the gateway API (see /openapi.json).

export type PowerState = 'on' | 'off' | 'estop' | 'unknown'
export type Direction = 'forward' | 'reverse'

export interface Status {
  firmware: { project: string; version: string; idf: string; built: string }
  system: {
    uptime_ms: number
    free_heap: number
    min_free_heap: number
    reset_reason: string
    partition: string
    ota_state: string
    coredump: boolean
  }
  wifi: {
    hostname: string
    station: { configured: boolean; connected: boolean; ssid: string; ip: string; rssi: number }
    access_point: { active: boolean; ssid: string; ip: string }
  }
  loconet: {
    rx_packets: number
    rx_dropped: number
    rx_bad_checksum: number
    tx_packets: number
    tx_failed: number
    collisions: number
    throttle_id: number
    last_rx_ms: number | null
    track_power: PowerState
  }
  websocket_clients: number
}

export interface Power {
  state: PowerState
  updated_ms: number | null
}

export interface Slot {
  slot: number
  kind?: 'fast_clock' | 'programmer'
  state: 'free' | 'common' | 'idle' | 'in_use'
  address: number
  speed: number // raw LocoNet: 0 stop, 1 emergency stop, 2..127
  speed_steps: number
  direction: Direction
  functions: boolean[]
  throttle_id: number
  updated_ms: number | null
}

export interface Switch {
  address: number
  position: 'closed' | 'thrown'
  updated_ms: number | null
}

export interface Sensor {
  address: number
  state: 'occupied' | 'free'
  updated_ms: number | null
}

export type ThrottleState = 'idle' | 'requesting' | 'claiming' | 'in_use' | 'failed' | 'lost'

export interface Throttle {
  address: number
  state: ThrottleState
  error: string | null
  slot: number | null
  speed: number // 0..126
  emergency_stop: boolean
  direction: Direction
  functions: boolean[] // F0..F28
  speed_steps: number
}

export interface ThrottleUpdate {
  speed?: number
  direction?: Direction
  emergency_stop?: boolean
  functions?: Record<string, boolean>
}

export interface LocoNetEvent {
  type: 'loconet'
  dir: 'rx' | 'tx'
  ts: number
  opcode: string
  name: string | null
  raw: string
  data: Record<string, unknown>
}

export type GatewayEvent =
  | LocoNetEvent
  | ({ type: 'power'; ts: number } & Power)
  | ({ type: 'slot'; ts: number } & Slot)
  | ({ type: 'switch'; ts: number } & Switch)
  | ({ type: 'sensor'; ts: number } & Sensor)
  | ({ type: 'throttle'; ts: number } & Throttle)
