export interface MapStationProps {
  x: number
  y: number
  angle: number
  nextStop: boolean
  trainHere: boolean
}

const PEOPLE = [-11, -4, 4]

/**
 * A station platform beside the track, with a canopy, a lamp and a few people in coats and hats
 * who turn up one by one while the train is on its way and board while it stands there. The next stop pulses gently.
 */
export default function MapStation({
  x,
  y,
  angle,
  nextStop,
  trainHere,
}: MapStationProps) {
  return (
    <g
      className="map-station"
      data-next={nextStop || undefined}
      data-boarding={trainHere || undefined}
      transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${angle.toFixed(1)})`}
      aria-hidden
    >
      <circle className="map-station-pulse" r="18" />
      <rect
        className="map-station-platform"
        x="-19"
        y="-3.5"
        width="38"
        height="8"
        rx="1.5"
      />
      <rect
        className="map-station-edge"
        x="-19"
        y="-3.5"
        width="38"
        height="1.6"
      />
      <rect
        className="map-station-canopy"
        x="-15"
        y="2.5"
        width="22"
        height="6"
        rx="1"
      />
      <path className="map-station-canopy-trim" d="M-15 8.5H7" />
      <g className="map-station-lamp" transform="translate(15 1)">
        <circle className="map-station-light" r="5" />
        <circle className="map-station-bulb" r="1.7" />
      </g>
      {PEOPLE.map((offset, index) => (
        <g key={offset} transform={`translate(${offset} 1)`}>
          <g
            className="map-person"
            style={{ animationDelay: `${index * 1.4}s` }}
          >
            <circle r="2.5" className={`map-person-coat map-person-${index}`} />
            <circle r="1.2" className="map-person-hat" />
          </g>
        </g>
      ))}
    </g>
  )
}
