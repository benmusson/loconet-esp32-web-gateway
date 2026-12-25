/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import withDefault from '../utils/withDefault'
import { ClockTime } from './common'
import { LightsLook } from './lights'
import {
  LIGHTS_HOUSE_LIMIT,
  LIGHTS_LED_LIMIT,
  VILLAGE_BUILDING_LIMIT,
  VILLAGE_DEPTH,
  VILLAGE_SCENERY_LIMIT,
  VILLAGE_WIDTH,
} from './limits'
import { villageTrack } from './track'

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
    packed: ['on', 'off'],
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
    packed: ['first_led', 'led_count', 'look', 'schedule'],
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
  {
    $id: 'VillageBuilding',
    packed: ['id', 'style', 'x', 'y', 'name', 'mirror', 'lights'],
  }
)
export type VillageBuilding = Static<typeof VillageBuilding>

export const VillageSceneryKind = Type.Union(
  [
    Type.Literal('tree'),
    Type.Literal('lamp'),
    Type.Literal('carriage'),
    Type.Literal('christmasTree'),
    Type.Literal('carolers'),
  ],
  { $id: 'VillageSceneryKind', description: 'What a piece of scenery is.' }
)
export type VillageSceneryKind = Static<typeof VillageSceneryKind>

export const VillageScenery = Type.Object(
  {
    kind: VillageSceneryKind,
    x: Type.Integer({
      minimum: 0,
      maximum: VILLAGE_WIDTH,
      description: 'Where it stands across the village, in map units.',
    }),
    y: Type.Integer({
      minimum: 0,
      maximum: VILLAGE_DEPTH,
      description: 'Where its foot stands, in map units from the back.',
    }),
    size: Type.Integer({
      minimum: 50,
      maximum: 150,
      default: 100,
      description: 'How large it is drawn, in percent of its usual size.',
    }),
    tint: Type.Integer({
      minimum: 0,
      maximum: 11,
      default: 0,
      description: 'Which of its colourings it is drawn in.',
    }),
    mirror: Type.Boolean({
      default: false,
      description: 'Drawn flipped left to right.',
    }),
  },
  {
    $id: 'VillageScenery',
    packed: ['kind', 'x', 'y', 'size', 'tint', 'mirror'],
    description:
      'A tree, lamp, carriage or other piece of scenery the user placed. It has no lights of its own.',
  }
)
export type VillageScenery = Static<typeof VillageScenery>

export const VillageConfig = Type.Object(
  {
    buildings: Type.Array(VillageBuilding, {
      maxItems: VILLAGE_BUILDING_LIMIT,
      default: [],
      description: `No two with the same id, and at most ${LIGHTS_HOUSE_LIMIT} with lights. The lit buildings become the board’s segments in the order of their first LED.`,
    }),
    track: villageTrack,
    scenery: Type.Array(VillageScenery, {
      maxItems: VILLAGE_SCENERY_LIMIT,
      default: [],
      description:
        'The trees, lamps, carriages and other scenery, drawn back to front by where they stand. Not buildings: they count toward neither limit.',
    }),
    scenery_saved: Type.Boolean({
      default: false,
      description:
        'False until scenery has been saved with the layout. Until then the app lays out its own round the track.',
    }),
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
