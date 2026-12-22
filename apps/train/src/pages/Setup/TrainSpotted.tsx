/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'
import { StatusRow } from '@loconet-web-gateway/ui'

import RowIcon from '../../components/RowIcon'
import useTrain from '../../hooks/useTrain'

/**
 * A live row saying where the layout last saw the train, from the latest track spot report or
 * the place the train is in, so you know it is on the rails and being noticed.
 */
export default function TrainSpotted({ config }: { config: TrainConfig }) {
  const reported = useTrain((state) => state.spotsSeen.at(-1)?.address ?? null)
  const zone = useTrain((state) => state.train?.zone ?? null)
  const place =
    reported === null
      ? zone === null
        ? null
        : config.zones[zone - 1]
      : config.zones.find((candidate) => candidate.sensor === reported)
  const seen = reported !== null || place != null
  return (
    <StatusRow
      leading={<RowIcon name="train" />}
      label="The train"
      detail={
        <span role="status">
          {!seen
            ? 'Not seen yet. It shows up here once it moves.'
            : place
              ? `Seen at ${place.name}.`
              : 'Seen on the track.'}
        </span>
      }
      value={
        <span className="setup-state" data-ok={seen || undefined}>
          {seen ? 'Found' : 'Waiting'}
        </span>
      }
    />
  )
}
