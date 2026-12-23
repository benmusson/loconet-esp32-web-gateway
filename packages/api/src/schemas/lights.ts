/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'
import { LIGHTS_HOUSE_LIMIT } from './limits'
import { LightsLocation, LightsMoments, LightsSky } from './moments'

const Channel = Type.Integer({ minimum: 0, maximum: 255 })

export const LightsWled = Type.Object(
  {
    enabled: Type.Boolean({
      default: false,
      description: 'Keep a connection to the lights board.',
    }),
    address: Type.String({
      maxLength: 63,
      pattern: '^[A-Za-z0-9.:-]*$',
      default: '',
      description:
        'The WLED board’s name or IP address, with a port if it is not 80, such as wled-village.local or 192.168.1.40:8080.',
    }),
  },
  { $id: 'LightsWled', description: 'The WLED board that drives the LEDs.' }
)
export type LightsWled = Static<typeof LightsWled>

export const LightsLook = Type.Object(
  {
    color: Type.Array(Channel, {
      minItems: 3,
      maxItems: 4,
      default: [255, 146, 39, 0],
      description:
        'Red, green, blue and, on RGBW LEDs, white. The default is a warm candle colour, about 2200 K.',
    }),
    brightness: Type.Integer({ minimum: 1, maximum: 255, default: 192 }),
    effect: Type.String({
      minLength: 1,
      maxLength: 31,
      default: 'Candle Multi',
      description:
        'A WLED effect by name, as GET /api/lights/effects lists them. An effect the board doesn’t have shows as Solid.',
    }),
  },
  { $id: 'LightsLook', packed: ['color', 'brightness', 'effect'] }
)
export type LightsLook = Static<typeof LightsLook>

export const LightsConfig = Type.Object(
  {
    wled: LightsWled,
    location: Type.Union([LightsLocation, Type.Null()], {
      default: null,
      description: 'Null until set. Dusk waits for it.',
    }),
    moments: LightsMoments,
  },
  {
    $id: 'LightsConfig',
    description:
      'The board, the village’s location and its moments. The buildings of the village layout that have lights are its houses.',
  }
)
export type LightsConfig = Static<typeof LightsConfig>

export const LightsSettings = Type.Object(
  {
    saved: Type.Boolean({
      description:
        'False until a configuration has been saved: the defaults are in use.',
    }),
    config: LightsConfig,
  },
  { $id: 'LightsSettings' }
)
export type LightsSettings = Static<typeof LightsSettings>

export const LightsBoard = Type.Object(
  {
    version: Type.String({ maxLength: 31, description: 'WLED’s version.' }),
    led_count: Type.Integer({ minimum: 0 }),
    segment_limit: Type.Integer({ minimum: 0 }),
  },
  { $id: 'LightsBoard', description: 'What the WLED board reported.' }
)
export type LightsBoard = Static<typeof LightsBoard>

export const LightsStatus = Type.Object(
  {
    connected: Type.Boolean({
      description: 'The gateway is connected to the WLED board.',
    }),
    on: Type.Boolean({
      description:
        'The village switch. A house is lit while it and the village are both on.',
    }),
    houses: Type.Array(
      Type.Object({
        building: Type.Integer({
          minimum: 1,
          maximum: 65535,
          description: 'The id of the building in the village layout.',
        }),
        on: Type.Boolean(),
      }),
      {
        maxItems: LIGHTS_HOUSE_LIMIT,
        description:
          'One entry per building with lights, in segment order: by first LED.',
      }
    ),
    board: Type.Union([LightsBoard, Type.Null()], {
      description: 'Null until the gateway has connected to the board.',
    }),
    sky: LightsSky,
  },
  { $id: 'LightsStatus' }
)
export type LightsStatus = Static<typeof LightsStatus>

export const LightsEffect = Type.Object(
  {
    id: Type.Integer({ minimum: 0, description: 'WLED’s number for it.' }),
    name: Type.String({ maxLength: 31 }),
  },
  { $id: 'LightsEffect' }
)
export type LightsEffect = Static<typeof LightsEffect>

export const LightsSwitch = Type.Object(
  { on: Type.Boolean() },
  { $id: 'LightsSwitch' }
)
export type LightsSwitch = Static<typeof LightsSwitch>

export const LightsController = Type.Object(
  {
    name: Type.String({
      maxLength: 63,
      description: 'The name the controller gives itself on the network.',
    }),
    hostname: Type.String({
      maxLength: 63,
      description: 'Its mDNS host name, such as wled-village.local.',
    }),
    ip: Type.String({ maxLength: 15, description: 'Its IPv4 address.' }),
    port: Type.Integer({ minimum: 1, maximum: 65535 }),
  },
  {
    $id: 'LightsController',
    description: 'A WLED controller found on the network.',
  }
)
export type LightsController = Static<typeof LightsController>
