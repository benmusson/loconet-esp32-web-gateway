/* SPDX-License-Identifier: GPL-3.0-or-later */
import { type Static, Type } from '@sinclair/typebox'

import withDefault from '../utils/withDefault'
import { DEFAULT_PIECES, DEFAULT_TRACK } from './defaultTrack'
import {
  TRACK_FRACTION,
  TRACK_PIECE_LIMIT,
  TRACK_ZONE_LIMIT,
  VILLAGE_DEPTH,
  VILLAGE_WIDTH,
} from './limits'

const units = (description: string, maximum: number) =>
  Type.Integer({ minimum: 0, maximum, default: 0, description })

const Heading = (description: string) =>
  Type.Integer({ minimum: 0, maximum: 359, default: 0, description })

export const TrackPieceKind = Type.Union(
  [Type.Literal('straight'), Type.Literal('curve'), Type.Literal('flex')],
  { $id: 'TrackPieceKind' }
)
export type TrackPieceKind = Static<typeof TrackPieceKind>

export const TrackPiece = Type.Object(
  {
    kind: TrackPieceKind,
    x: units(
      'Where it starts across the map, in map units from the left end.',
      VILLAGE_WIDTH
    ),
    y: units(
      'Where it starts down the map, in map units from the back.',
      VILLAGE_DEPTH
    ),
    heading: Heading(
      'The way it runs from its start, in degrees clockwise from the right on the map.'
    ),
    length: units('straight: how long it is.', 2000),
    radius: units('curve: its radius.', 2000),
    turn: Type.Integer({
      minimum: -360,
      maximum: 360,
      default: 0,
      description:
        'curve: how far it turns, in degrees; positive turns left as it runs from its start.',
    }),
    end_x: units('flex: where it ends across the map.', VILLAGE_WIDTH),
    end_y: units('flex: where it ends down the map.', VILLAGE_DEPTH),
    end_heading: Heading('flex: the way it runs where it ends.'),
    start_handle: units(
      'flex: how far its first handle reaches along the way it runs from its start.',
      VILLAGE_WIDTH
    ),
    end_handle: units(
      'flex: how far its second handle reaches back from where it ends.',
      VILLAGE_WIDTH
    ),
  },
  {
    $id: 'TrackPiece',
    packed: [
      'kind',
      'x',
      'y',
      'heading',
      'length',
      'radius',
      'turn',
      'end_x',
      'end_y',
      'end_heading',
      'start_handle',
      'end_handle',
    ],
    description:
      'One piece of track lying where it was put. Each kind reads only its own fields; the others stay 0. Two ends join where they meet facing each other.',
  }
)
export type TrackPiece = Static<typeof TrackPiece>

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
  { $id: 'TrackZone', packed: ['sensor', 'start'] }
)
export type TrackZone = Static<typeof TrackZone>

export const VillageTrack = Type.Object(
  {
    pieces: Type.Array(TrackPiece, {
      maxItems: TRACK_PIECE_LIMIT,
      default: DEFAULT_PIECES,
      description:
        'The pieces of track, in no order. The loop is the ring of joined pieces; it starts where the first of them in the list starts and runs the way that one runs. Until the pieces close a ring, the app closes the longest joined run with a flex piece. A track saved without pieces takes the default loop.',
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
