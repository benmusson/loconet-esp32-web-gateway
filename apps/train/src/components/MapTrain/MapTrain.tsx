import trackPoint, { TRACK } from '../../utils/trackPoint'

export interface MapTrainProps {
  fraction: number | null
  lightsOn: boolean
}

/**
 * The loco, on the track at a fraction of the loop, or in the middle of the village when its
 * position is not known.
 */
export default function MapTrain({ fraction, lightsOn }: MapTrainProps) {
  const point =
    fraction === null
      ? { x: TRACK.centerX, y: TRACK.centerY, angle: 0 }
      : trackPoint(fraction)
  return (
    <g
      className="map-train"
      data-lights={lightsOn || undefined}
      transform={`translate(${point.x.toFixed(1)} ${point.y.toFixed(1)}) rotate(${point.angle.toFixed(1)})`}
    >
      <path className="map-train-beam" d="M13 -3 34 -10V10L13 3Z" />
      <rect
        className="map-train-body"
        x="-14"
        y="-7"
        width="26"
        height="14"
        rx="3"
      />
      <rect
        className="map-train-cab"
        x="-13"
        y="-5"
        width="8"
        height="10"
        rx="1.5"
      />
      <circle className="map-train-lamp" cx="11" cy="0" r="2.2" />
    </g>
  )
}
