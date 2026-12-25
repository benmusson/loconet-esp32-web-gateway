/* SPDX-License-Identifier: GPL-3.0-or-later */
import type {
  LightsStatus,
  Packet,
  Slot,
  Snapshot,
  Status,
  Throttle,
  TrainConfig,
  TrainStatus,
} from '@loconet-web-gateway/api'

export function status(overrides: Partial<Status['system']> = {}): Status {
  return {
    firmware: { version: '1.0.0', idf: 'v5.4', built: '2026-12-01' },
    system: {
      uptime_ms: 10_000,
      free_heap: 120_000,
      min_free_heap: 100_000,
      largest_free_block: 60_000,
      tasks: [{ name: 'gateway', min_free_stack: 3_800 }],
      reset_reason: 'power_on',
      partition: 'ota_0',
      ota_state: 'valid',
      crash_dump: false,
      time: '2026-12-20T17:05:00',
      clock: 'network',
      ...overrides,
    },
    network: {
      hostname: 'loconet-gw',
      station: {
        configured: true,
        connected: true,
        ssid: 'layout',
        ip: '192.168.1.20',
        rssi: -60,
      },
      access_point: { active: false, ssid: '', ip: '' },
    },
    loconet: {
      received: 0,
      sent: 0,
      bad_checksums: 0,
      dropped_packets: 0,
      busy_messages: 0,
      collisions: 0,
      throttle_id: 4660,
      last_packet_ms: null,
    },
    clients: 1,
  }
}

export function packet(ts: number, bytes = 'B0 0B 30 74'): Packet {
  return { ts, opcode: 0xb0, name: 'SW_REQ', bytes, fields: { address: 12 } }
}

export function throttle(overrides: Partial<Throttle> = {}): Throttle {
  return {
    address: 3,
    state: 'in_use',
    error: null,
    slot: 5,
    speed: 0,
    emergency_stop: false,
    direction: 'forward',
    functions: Array.from({ length: 29 }, () => false),
    speed_steps: '128',
    ...overrides,
  }
}

export function slot(overrides: Partial<Slot> = {}): Slot {
  return {
    slot: 5,
    status: {
      activity: 'in_use',
      consist: 'none',
      speed_steps: '128',
      advanced_consisting: false,
    },
    address: 3,
    speed: 0,
    direction: 'forward',
    functions: Array.from({ length: 13 }, () => false),
    track: {
      power: true,
      running: true,
      loconet_1_1: true,
      programming_busy: false,
    },
    throttle_id: 4660,
    updated_ms: 1_000,
    ...overrides,
  }
}

export function snapshot(overrides: Partial<Snapshot> = {}): Snapshot {
  return {
    type: 'snapshot',
    ts: 10_000,
    status: status(),
    power: { state: 'on', updated_ms: 500 },
    slots: [slot()],
    switches: [{ address: 12, direction: 'closed', updated_ms: 900 }],
    sensors: [{ address: 7, source: 'aux', state: 'off', updated_ms: 800 }],
    throttles: [throttle()],
    train: train(),
    lights: lights(),
    packets: [packet(9_000), packet(9_500, 'A0 05 00 5A')],
    ...overrides,
  }
}

export function lights(overrides: Partial<LightsStatus> = {}): LightsStatus {
  return {
    connected: true,
    on: true,
    houses: [
      { building: 1, on: true },
      { building: 4, on: false },
    ],
    board: { version: '0.14.0', led_count: 224, segment_limit: 32 },
    sky: { moment: null, sunset: '16:32', dusk: '16:12', cloud_cover: null },
    ...overrides,
  }
}

export function train(overrides: Partial<TrainStatus> = {}): TrainStatus {
  return {
    state: 'stopped',
    mode: 'timetable',
    finishing: false,
    direction: 'forward',
    zone: null,
    next_zone: null,
    speed: 0,
    functions: Array.from({ length: 29 }, () => false),
    timetable: [],
    trips: 0,
    running_ms: 0,
    problem: null,
    zones: [],
    message: null,
    schedule: { enabled: false, active: false, starts: null, stops: null },
    time: '17:05',
    day: 'friday',
    ...overrides,
  }
}

const zoneNames = [
  'Church',
  'Eastgate',
  'Bridge',
  'Westbury',
  'Mill',
  'School',
  'Tunnel',
  'Farm',
]

export function trainConfig(overrides: Partial<TrainConfig> = {}): TrainConfig {
  return {
    train: {
      address: 2,
      speed_limit: 80,
      functions: [
        { number: 0, label: 'Lights', momentary: false, lights: true },
        { number: 1, label: 'Bell', momentary: true, lights: false },
      ],
    },
    zones: zoneNames.map((name, index) => ({
      name,
      sensor: index + 1,
      station: index === 1 || index === 3,
      approach_speed: 15,
      stop_delay_s: 2,
      timeout_s: 30,
    })),
    timetable: {
      regular_speed: 40,
      leisurely_speed: 25,
      express_speed: 60,
      dwell_min_s: 15,
      dwell_max_s: 45,
      reverse_percent: 30,
      extra_laps_percent: 25,
      extra_laps_max: 2,
      pace_percent: 50,
    },
    schedule: {
      enabled: true,
      days: Array.from({ length: 7 }, () => ({
        enabled: true,
        start: '17:00',
        stop: '21:00',
      })),
      time_zone: 'CST6CDT,M3.2.0,M11.1.0',
    },
    ...overrides,
  }
}
