/* SPDX-License-Identifier: GPL-3.0-or-later */
import useTrackGeometry from '../../../track/hooks/useTrackGeometry'
import MapGround from '../MapGround'
import MapSky from '../MapSky'
import MapTrack from '../MapTrack'
import '../VillageMap/villageMap.css'
import './mapBackdrop.css'

/**
 * The village without its houses, dimmed under a slow shimmer, while the train and its
 * settings are on their way. Decorative.
 */
export default function MapBackdrop() {
  const geometry = useTrackGeometry()
  return (
    <figure className="village-map map-backdrop" aria-hidden>
      <svg
        className="map-drawing"
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <MapSky geometry={geometry} />
        <MapGround />
        <MapTrack geometry={geometry} />
      </svg>
      <span className="map-backdrop-shimmer" />
    </figure>
  )
}
