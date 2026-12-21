/* SPDX-License-Identifier: GPL-3.0-or-later */
import type { TrainConfig } from '@loconet-web-gateway/api'

import useTrain from '../../hooks/useTrain'

/**
 * A live note of where the layout last saw the train, from the latest track spot report or the
 * zone the train is in, so you know it is on the rails and being noticed.
 */
export default function TrainSpotted({ config }: { config: TrainConfig }) {
  const reported = useTrain((state) => state.spotsSeen.at(-1)?.address ?? null)
  const zone = useTrain((state) => state.train?.zone ?? null)
  const spot =
    reported ??
    (zone === null ? null : (config.zones[zone - 1]?.sensor ?? null))
  return (
    <p className="setup-spotted" role="status">
      {spot === null
        ? "We haven't seen the train on a track spot yet. It shows up here once it moves."
        : `We can see your train at track spot ${spot}.`}
    </p>
  )
}
