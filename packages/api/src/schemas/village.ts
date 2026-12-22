/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import withDefault from '../utils/withDefault'
import { ClockTime } from './common'
import { LIGHTS_HOUSE_LIMIT, LIGHTS_LED_LIMIT, LightsLook } from './lights'
import { VILLAGE_DEPTH, VILLAGE_WIDTH, villageTrack } from './track'

export const VILLAGE_BUILDING_LIMIT = 64

export const VillageStyle = Type.Union(
  [
    Type.Literal('shop'),
    Type.Literal('timbered'),
    Type.Literal('terrace'),
    Type.Literal('cottage'),
    Type.Literal('townhouse'),
    Type.Literal('inn'),
    Type.Literal('church'),
    Type.Literal('bakery'),
    Type.Literal('toyshop'),
    Type.Literal('tower'),
  ],
  { $id: 'VillageStyle', description: 'How the app draws a building.' }
)
export type VillageStyle = Static<typeof VillageStyle>

const ScheduleTime = (description: string) =>
  Type.Union([ClockTime, Type.Null()], { default: null, description })

export const VillageSchedule = Type.Object(
  {
    on: ScheduleTime(
      'When the building lights each evening, in place of Dusk. Null follows Dusk.'
    ),
    off: ScheduleTime(
      'When it goes dark, in place of Lights out. Null follows Lights out.'
    ),
  },
  {
    $id: 'VillageSchedule',
    description:
      'A building’s own times, such as a shop that closes at 21:00. Switching by hand wins until the next of them.',
  }
)
export type VillageSchedule = Static<typeof VillageSchedule>

export const VillageLights = Type.Object(
  {
    first_led: Type.Integer({
      minimum: 0,
      maximum: LIGHTS_LED_LIMIT - 1,
      description:
        'The building’s first LED, counted from 0 across every output of the board.',
    }),
    led_count: Type.Integer({ minimum: 1, maximum: 32, default: 7 }),
    look: LightsLook,
    schedule: withDefault(VillageSchedule, { on: null, off: null }),
  },
  {
    $id: 'VillageLights',
    description:
      'A building’s own LEDs on the WLED board, which become one segment. No two buildings share an LED.',
  }
)
export type VillageLights = Static<typeof VillageLights>

export const VillageBuilding = Type.Object(
  {
    id: Type.Integer({
      minimum: 1,
      maximum: 65535,
      description:
        'Stays the same while the building exists, wherever it moves in the list.',
    }),
    style: VillageStyle,
    x: Type.Integer({
      minimum: 0,
      maximum: VILLAGE_WIDTH,
      description:
        'Where the building stands across the village, in the app’s map units from the left end.',
    }),
    y: Type.Integer({
      minimum: 0,
      maximum: VILLAGE_DEPTH,
      description:
        'Where the building’s front stands, in map units from the back, along the window.',
    }),
    name: Type.String({ maxLength: 23, default: '' }),
    mirror: Type.Boolean({
      default: false,
      description: 'Drawn flipped left to right.',
    }),
    lights: Type.Union([VillageLights, Type.Null()], {
      default: null,
      description: 'The building’s LEDs, or null when it has none.',
    }),
  },
  { $id: 'VillageBuilding' }
)
export type VillageBuilding = Static<typeof VillageBuilding>

export const VillageConfig = Type.Object(
  {
    buildings: Type.Array(VillageBuilding, {
      maxItems: VILLAGE_BUILDING_LIMIT,
      default: [],
      description: `No two with the same id, and at most ${LIGHTS_HOUSE_LIMIT} with lights. The lit buildings become the board’s segments in the order of their first LED.`,
    }),
    track: villageTrack,
  },
  { $id: 'VillageConfig' }
)
export type VillageConfig = Static<typeof VillageConfig>

export const VillageSettings = Type.Object(
  {
    saved: Type.Boolean({
      description:
        'False until a layout has been saved. Until then the app draws its own village on the default track.',
    }),
    config: VillageConfig,
  },
  { $id: 'VillageSettings' }
)
export type VillageSettings = Static<typeof VillageSettings>
