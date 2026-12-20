import type {
  Packet,
  Slot,
  Snapshot,
  Status,
  Throttle,
} from '@loconet-gateway/api'

export function status(overrides: Partial<Status['system']> = {}): Status {
  return {
    firmware: { version: '1.0.0', idf: 'v5.4', built: '2026-12-01' },
    system: {
      uptime_ms: 10_000,
      free_heap: 120_000,
      min_free_heap: 100_000,
      reset_reason: 'power_on',
      partition: 'ota_0',
      ota_state: 'valid',
      crash_dump: false,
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
    packets: [packet(9_000), packet(9_500, 'A0 05 00 5A')],
    ...overrides,
  }
}
