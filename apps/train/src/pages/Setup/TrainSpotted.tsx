import { useState } from 'react'

import useTrain from '../../hooks/useTrain'

/**
 * A live note of where the layout last saw the train since this step opened, so you know it is
 * on the rails and being noticed.
 */
export default function TrainSpotted() {
  const [since] = useState(() => Date.now())
  const spot = useTrain(
    (state) => state.spotsSeen.findLast((report) => report.at >= since) ?? null
  )
  return (
    <p className="setup-spotted" role="status">
      {spot
        ? `We can see your train at track spot ${spot.address}.`
        : "We haven't seen the train on a track spot yet. It shows up here once it moves."}
    </p>
  )
}
