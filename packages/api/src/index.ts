/* SPDX-License-Identifier: GPL-3.0-or-later */
import { defineApi } from '@loconet-web-gateway/api-tools'

import { eventRoutes } from './routes/events'
import { layoutRoutes } from './routes/layout'
import { statusRoutes } from './routes/status'
import { systemRoutes } from './routes/system'
import { throttleRoutes } from './routes/throttles'
import { trainRoutes } from './routes/train'
import {
  ApiError,
  ClockSet,
  ClockSource,
  Direction,
  Event,
  GatewayClock,
  Message,
  NetworkSettings,
  Packet,
  PacketEvent,
  Power,
  PowerEvent,
  Sensor,
  SensorEvent,
  Slot,
  SlotEvent,
  Snapshot,
  SpeedSteps,
  Status,
  StatusEvent,
  Switch,
  SwitchDirection,
  SwitchEvent,
  Throttle,
  ThrottleEvent,
  TimeSettings,
  TrainConfig,
  TrainDay,
  TrainDrive,
  TrainEvent,
  TrainFunction,
  TrainLoco,
  TrainPace,
  TrainSchedule,
  TrainSettings,
  TrainStart,
  TrainStatus,
  TrainTimetable,
  TrainTrip,
  TrainZone,
  TrainZoneStats,
  TransmitEvent,
  Weekday,
} from './schemas'

export * from './schemas'

/** The LocoNet web gateway's API: the single source for its OpenAPI document, C route table and UI types. */
export const api = defineApi({
  title: 'LocoNet Web Gateway',
  version: '1.0.0',
  summary: 'Watch and operate a LocoNet bus over HTTP and a WebSocket.',
  description:
    'Every write returns at once: the gateway queues the LocoNet messages and reports their outcome as events on `/api/events`. Layout state is built from bus traffic, so an item appears only after the gateway has seen a message about it. Field names and values follow the LocoNet Personal Use Edition 1.0 specification. Times are milliseconds since the gateway started.',
  license: 'GPL-3.0-or-later',
  tags: [
    { name: 'status', description: 'Gateway health and counters.' },
    {
      name: 'layout',
      description:
        'Track power, command station slots, switches and sensors, as seen on the bus.',
    },
    {
      name: 'throttles',
      description: 'Locos the gateway drives on behalf of API clients.',
    },
    {
      name: 'train',
      description:
        'One train running a loop of block-detected zones: a timetable between stations, stall detection and a weekly schedule.',
    },
    {
      name: 'events',
      description: 'Live state and bus traffic over a WebSocket.',
    },
    {
      name: 'system',
      description:
        'Network settings, the clock, firmware updates and diagnostics.',
    },
  ],
  schemas: [
    ApiError,
    Direction,
    SwitchDirection,
    SpeedSteps,
    Power,
    Slot,
    Switch,
    Sensor,
    Throttle,
    Packet,
    ClockSource,
    Status,
    NetworkSettings,
    TimeSettings,
    GatewayClock,
    ClockSet,
    Snapshot,
    PacketEvent,
    TransmitEvent,
    PowerEvent,
    SlotEvent,
    SwitchEvent,
    SensorEvent,
    TrainZone,
    TrainFunction,
    TrainLoco,
    TrainTimetable,
    Weekday,
    TrainDay,
    TrainSchedule,
    TrainConfig,
    TrainSettings,
    TrainZoneStats,
    TrainPace,
    TrainTrip,
    TrainStart,
    TrainStatus,
    TrainDrive,
    ThrottleEvent,
    TrainEvent,
    StatusEvent,
    Event,
    Message,
  ],
  routes: [
    ...statusRoutes,
    ...layoutRoutes,
    ...throttleRoutes,
    ...trainRoutes,
    ...eventRoutes,
    ...systemRoutes,
  ],
})
