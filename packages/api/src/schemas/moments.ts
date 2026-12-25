/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import withDefault from '../utils/withDefault'
import { ClockTime } from './common'
import { DUSK_WEATHER_MIN } from './limits'

const minutes = (
  minimum: number,
  maximum: number,
  value: number,
  description: string
) => Type.Integer({ minimum, maximum, default: value, description })

const gap = (value: number) =>
  Type.Integer({
    minimum: 1,
    maximum: 600,
    default: value,
    description: 'Seconds between one building and the next.',
  })

export const LightsMoment = Type.Union(
  [
    Type.Literal('dusk'),
    Type.Literal('lights_out'),
    Type.Literal('night_life'),
    Type.Literal('house_party'),
  ],
  {
    $id: 'LightsMoment',
    description:
      'A time when the gateway changes buildings by itself. Each building goes back to its normal look afterwards.',
  }
)
export type LightsMoment = Static<typeof LightsMoment>

export const LightsDusk = Type.Object(
  {
    enabled: Type.Boolean({ default: true }),
    before_sunset_min: minutes(
      0,
      120,
      20,
      'How long before sunset the first building lights.'
    ),
    gap_s: gap(30),
    weather: Type.Boolean({
      default: false,
      description: `Read the cloud cover from Open-Meteo and start up to ${DUSK_WEATHER_MIN} minutes earlier under a grey sky. Without internet Dusk keeps to sunset.`,
    }),
  },
  {
    $id: 'LightsDusk',
    description:
      'Before sunset the buildings light one at a time, in a random order. Needs the village’s location.',
  }
)
export type LightsDusk = Static<typeof LightsDusk>

export const LightsOut = Type.Object(
  {
    enabled: Type.Boolean({ default: true }),
    time: withDefault(ClockTime, '23:00'),
    gap_s: gap(45),
  },
  {
    $id: 'LightsOut',
    description:
      'At a set time the lit buildings go dark one at a time, in a random order.',
  }
)
export type LightsOut = Static<typeof LightsOut>

export const LightsNightLife = Type.Object(
  {
    enabled: Type.Boolean({ default: true }),
    until: withDefault(
      { ...ClockTime, description: 'Morning: no building lights after it.' },
      '06:30'
    ),
    every_min: minutes(5, 240, 30, 'About how often a building lights.'),
    stay_min: minutes(1, 30, 4, 'How long it stays lit.'),
  },
  {
    $id: 'LightsNightLife',
    description:
      'Between Lights out and morning, now and then one dark building lights for a few minutes, as if someone got up.',
  }
)
export type LightsNightLife = Static<typeof LightsNightLife>

export const LightsHouseParty = Type.Object(
  {
    enabled: Type.Boolean({ default: false }),
    every_min: minutes(10, 480, 90, 'About how often a party starts.'),
    party_min: minutes(1, 30, 3, 'How long it lasts.'),
  },
  {
    $id: 'LightsHouseParty',
    description:
      'Between Dusk and Lights out, now and then one lit building plays a colourful effect for a few minutes.',
  }
)
export type LightsHouseParty = Static<typeof LightsHouseParty>

export const LightsMoments = Type.Object(
  {
    dusk: LightsDusk,
    lights_out: LightsOut,
    night_life: LightsNightLife,
    house_party: LightsHouseParty,
  },
  {
    $id: 'LightsMoments',
    description:
      'Switching the village or a building by hand wins until the next moment changes that building.',
  }
)
export type LightsMoments = Static<typeof LightsMoments>

export const LightsLocation = Type.Object(
  {
    name: Type.String({
      maxLength: 47,
      default: '',
      description: 'The town, as the app found it, to show.',
    }),
    latitude: Type.Integer({
      minimum: -9000,
      maximum: 9000,
      description: 'Hundredths of a degree, north positive.',
    }),
    longitude: Type.Integer({
      minimum: -18000,
      maximum: 18000,
      description: 'Hundredths of a degree, east positive.',
    }),
  },
  {
    $id: 'LightsLocation',
    description:
      'Where the village is, for its sunset and weather. A town is close enough.',
  }
)
export type LightsLocation = Static<typeof LightsLocation>

export const LightsSky = Type.Object(
  {
    moment: Type.Union([LightsMoment, Type.Null()], {
      description:
        'The moment changing buildings now. A running Dusk or Lights out comes first, then a party, then night life.',
    }),
    sunset: Type.Union([ClockTime, Type.Null()], {
      description:
        'Today’s sunset at the village. Null without a location, a set clock or a sunset that day.',
    }),
    dusk: Type.Union([ClockTime, Type.Null()], {
      description:
        'When Dusk starts today, weather included. Null while Dusk is disabled or the sunset is unknown.',
    }),
    cloud_cover: Type.Union(
      [Type.Integer({ minimum: 0, maximum: 100 }), Type.Null()],
      {
        description:
          'The percent cloud cover at dusk Open-Meteo last gave. Null until read, or with weather off.',
      }
    ),
  },
  { $id: 'LightsSky', description: 'Today’s moments.' }
)
export type LightsSky = Static<typeof LightsSky>
