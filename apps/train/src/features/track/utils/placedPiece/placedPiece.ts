/* SPDX-License-Identifier: GPL-3.0-or-later */
import {
  type TrackPiece,
  VILLAGE_DEPTH,
  VILLAGE_WIDTH,
} from '@loconet-web-gateway/api'

import { normalizeHeading } from '../../../../utils/geometry'
import type { ChainSegment } from '../trackChain'
import type { TrackPose } from '../trackPose'

const clamp = (value: number, high: number) =>
  Math.min(high, Math.max(0, Math.round(value)))

/**
 * A heading in whole degrees from 0 up to 360.
 * @param degrees Any heading.
 */
export const wholeHeading = (degrees: number): number =>
  normalizeHeading(Math.round(degrees))

/**
 * A pose rounded to whole map units and degrees and kept on the plan.
 * @param pose Any pose.
 */
export function wholePose({ x, y, heading }: TrackPose): TrackPose {
  return {
    x: clamp(x, VILLAGE_WIDTH),
    y: clamp(y, VILLAGE_DEPTH),
    heading: wholeHeading(heading),
  }
}

/**
 * One link of a laid run put down on its own where it started, rounded as the schema keeps it.
 * @param start Where it starts.
 * @param segment The link; a flex link's pose is where it ends.
 */
export default function placedPiece(
  start: TrackPose,
  segment: ChainSegment
): TrackPiece {
  const at = wholePose(start)
  const flex = segment.kind === 'flex'
  const end = flex ? wholePose(segment) : { x: 0, y: 0, heading: 0 }
  return {
    kind: segment.kind,
    ...at,
    length: segment.kind === 'straight' ? Math.round(segment.length) : 0,
    radius: segment.kind === 'curve' ? Math.round(segment.radius) : 0,
    turn: segment.kind === 'curve' ? Math.round(segment.turn) : 0,
    end_x: end.x,
    end_y: end.y,
    end_heading: end.heading,
    start_handle: flex ? Math.round(segment.start_handle) : 0,
    end_handle: flex ? Math.round(segment.end_handle) : 0,
  }
}
