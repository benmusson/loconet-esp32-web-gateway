/* SPDX-License-Identifier: GPL-3.0-or-later */
import { useMemo } from 'react'

import Loop from '../../components/Loop'
import { snowfallLoop } from '../../utils/loops'
import type { TrackGeometry } from '../../utils/trackPoint'

const FLAKES = Array.from({ length: 14 }, (_, index) => ({
  x: (index * 53) % 100,
  phase: ((index * 7) % 13) / 13,
  seconds: 10 + (index % 5) * 2,
  size: 1 + (index % 3) * 0.5,
}))

/**
 * Snow falling over the village: a handful of flakes, each drifting down the map on its own.
 */
export default function MapSnow({
  geometry,
  active,
  reduced,
}: {
  geometry: TrackGeometry
  active: boolean
  reduced: boolean
}) {
  const falls = useMemo(
    () =>
      FLAKES.map((flake) =>
        snowfallLoop(geometry.height, flake.seconds * 1_000)
      ),
    [geometry.height]
  )
  if (reduced) return null
  return (
    <>
      {FLAKES.map((flake, index) => (
        <Loop
          key={flake.x}
          className="map-flake"
          loop={falls[index]}
          phase={flake.phase}
          active={active}
          reduced={reduced}
          style={{
            left: (flake.x / 100) * geometry.width,
            width: flake.size * 2,
            height: flake.size * 2,
          }}
        />
      ))}
    </>
  )
}
