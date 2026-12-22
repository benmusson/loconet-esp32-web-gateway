/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import withDefault from '../utils/withDefault'
import { DEFAULT_TRACK } from './defaultTrack'

export { DEFAULT_TRACK } from './defaultTrack'

export const TRACK_SEGMENT_LIMIT = 48
export const TRACK_ZONE_LIMIT = 16
export const VILLAGE_WIDTH = 800
export const VILLAGE_DEPTH = 340
export const TRACK_FRACTION = 10000

const units = (description: string, maximum: number) =>
  Type.Integer({ minimum: 0, maximum, default: 0, description })

const Heading = (description: string) =>
  Type.Integer({ minimum: 0, maximum: 359, default: 0, description })

export const TrackStart = Type.Object(
  {
    x: units('Across the map, in map units from the left end.', VILLAGE_WIDTH),
    y: units('Down the map, in map units from the back.', VILLAGE_DEPTH),
    heading: Heading(
      'The way the train runs forward from here, in degrees clockwise from the right on the map.'
    ),
  },
  {
    $id: 'TrackStart',
    description: 'Where the loop begins and which way it runs from there.',
  }
)
export type TrackStart = Static<typeof TrackStart>

export const TrackSegmentKind = Type.Union(
  [Type.Literal('straight'), Type.Literal('curve'), Type.Literal('flex')],
  { $id: 'TrackSegmentKind' }
)
export type TrackSegmentKind = Static<typeof TrackSegmentKind>

export const TrackSegment = Type.Object(
  {
    kind: TrackSegmentKind,
    length: units('straight: how long it is.', 2000),
    radius: units('curve: its radius.', 2000),
    turn: Type.Integer({
      minimum: -360,
      maximum: 360,
      default: 0,
      description:
        'curve: how far it turns, in degrees; positive turns left as the train runs forward.',
    }),
    x: units('flex: where it ends across the map.', VILLAGE_WIDTH),
    y: units('flex: where it ends down the map.', VILLAGE_DEPTH),
    heading: Heading('flex: the way it runs where it ends.'),
    start_handle: units(
      'flex: how far its first handle reaches along the way the track runs where it starts.',
      VILLAGE_WIDTH
    ),
    end_handle: units(
      'flex: how far its second handle reaches back from where it ends.',
      VILLAGE_WIDTH
    ),
  },
  {
    $id: 'TrackSegment',
    description:
      'One piece of the loop, following on from the one before. Each kind reads only its own fields; the others stay 0.',
  }
)
export type TrackSegment = Static<typeof TrackSegment>

export const TrackZone = Type.Object(
  {
    sensor: Type.Integer({
      minimum: 1,
      maximum: 2048,
      description: 'The zone’s sensor address, which ties it to its zone.',
    }),
    start: Type.Integer({
      minimum: 0,
      maximum: TRACK_FRACTION - 1,
      description: `Where the zone begins, in ${TRACK_FRACTION}ths of the way round from the loop’s start, running forward.`,
    }),
  },
  { $id: 'TrackZone' }
)
export type TrackZone = Static<typeof TrackZone>

export const VillageTrack = Type.Object(
  {
    start: TrackStart,
    segments: Type.Array(TrackSegment, {
      maxItems: TRACK_SEGMENT_LIMIT,
      description:
        'The loop’s pieces in the order the train passes them running forward. The app closes any gap left between the last and the start with a flex piece.',
    }),
    zones: Type.Array(TrackZone, {
      maxItems: TRACK_ZONE_LIMIT,
      default: [],
      description:
        'Where each zone lies along the loop, learned from the train. Empty until learned, when the app shares the loop out itself.',
    }),
  },
  {
    $id: 'VillageTrack',
    description:
      'The single loop of track the train runs on, as the map draws it.',
  }
)
export type VillageTrack = Static<typeof VillageTrack>

export const villageTrack = withDefault(VillageTrack, DEFAULT_TRACK)
