/* SPDX-License-Identifier: GPL-3.0-or-later */
import useMapGeometry from '../../hooks/useMapGeometry'
import MapDecor from '../MapDecor'
import MapSky from '../MapSky'
import MapSquare from '../MapSquare'
import MapTrack from '../MapTrack'
import '../VillageMap/villageMap.css'
import './mapBackdrop.css'

/**
 * The village without its buildings, dimmed under a slow shimmer, while the train and its
 * settings are on their way. Decorative.
 */
export default function MapBackdrop() {
  const geometry = useMapGeometry()
  return (
    <figure className="village-map map-backdrop" aria-hidden>
      <svg
        className="map-drawing"
        viewBox={`0 0 ${geometry.width} ${geometry.height}`}
        preserveAspectRatio="xMidYMid slice"
        aria-hidden
      >
        <MapSky geometry={geometry} />
        <MapDecor geometry={geometry} />
        <MapSquare geometry={geometry} />
        <MapTrack geometry={geometry} />
      </svg>
      <span className="map-backdrop-shimmer" />
    </figure>
  )
}
