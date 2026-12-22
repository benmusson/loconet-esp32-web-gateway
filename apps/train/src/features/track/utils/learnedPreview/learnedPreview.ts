/* SPDX-License-Identifier: GPL-3.0-or-later */
import { TRACK_FRACTION, type TrackZone } from '@loconet-web-gateway/api'

import type { LearnedLoop } from '../learnedLoop'
import zoneStarts from '../zoneStarts'

/** Where the train started on the loop as drawn, and whether it went round against the way the loop was drawn. */
export interface LearnedStart {
  fraction: number
  reverse: boolean
}

/** A learned lap laid on the loop: where each zone starts on it the way the train runs, and on the loop as drawn. */
export interface LearnedLayout {
  zones: TrackZone[]
  shown: TrackZone[]
}

const flip = (fraction: number) => (1 - fraction) % 1

/**
 * A learned lap laid on the loop from where the train started, each zone as long as its share of the lap and the
 * first as far on as the lap says. When the
 * train went against the way the loop was drawn, the zones are laid on the loop turned round, so forward runs the way
 * the train went. Also where the zones start on the loop as drawn, to show before saving.
 * @param loop The learned lap.
 * @param start Where the train started and which way it went.
 */
export default function learnedPreview(
  loop: LearnedLoop,
  { fraction, reverse }: LearnedStart
): LearnedLayout {
  const sensors = loop.zones.map(({ sensor }) => sensor)
  const zones = zoneStarts(
    sensors,
    loop.lengths,
    (reverse ? flip(fraction) : fraction) + loop.lead
  )
  return {
    zones,
    shown: reverse
      ? zones.map((zone) => ({
          ...zone,
          start: (TRACK_FRACTION - zone.start) % TRACK_FRACTION,
        }))
      : zones,
  }
}
