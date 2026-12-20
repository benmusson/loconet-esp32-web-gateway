import { Icon, Section } from '@esp32-web/ui'
import type { TrainStatus, TrainZone } from '@loconet-gateway/api'
import { formatAge } from '@loconet-gateway/common'
import { type CSSProperties, useMemo } from 'react'

import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import useHistorySince from '../../hooks/useHistorySince'
import formatSpan from '../../utils/formatSpan'
import hitsByAddress from '../../utils/hitsByAddress'
import type { ZoneStat } from '../../utils/zoneStats'

const HITS_SHOWN = 3

export interface ZoneTrackProps {
  train: TrainStatus
  zones: TrainZone[]
  stats: ZoneStat[]
  fromGateway: boolean
}

/**
 * The zones in the order the train passes them, marking where it is and where it goes next, each
 * with its sensor, recent hits and the time it takes to get there.
 */
export default function ZoneTrack({
  train,
  zones,
  stats,
  fromGateway,
}: ZoneTrackProps) {
  const hits = useGateway((state) => state.sensorHits)
  const sensors = useGateway((state) => state.sensors)
  const now = useGatewayNow()
  const since = useHistorySince()
  const recent = useMemo(() => hitsByAddress(hits, HITS_SHOWN), [hits])

  return (
    <Section
      title="Zones"
      description={`In the order the train passes them. Took is the time from the zone before${!fromGateway && since ? `; figures since ${since}` : ''}.`}
    >
      <ol
        className="zone-track"
        style={{ '--zones': zones.length } as CSSProperties}
      >
        {zones.map((zone, index) => {
          const number = index + 1
          const stat = stats[index]
          const here = train.zone === number
          const next = train.next_zone === number
          const sensorOn = sensors[zone.sensor]?.state === 'on'
          const times = recent.get(zone.sensor) ?? []
          return (
            <li
              key={zone.sensor}
              className="zone-node"
              data-here={here || undefined}
              data-next={next || undefined}
            >
              <div className="zone-rail" aria-hidden>
                <span className="zone-dot">
                  {here ? <Icon name="train" size={14} /> : number}
                </span>
              </div>
              <div className="zone-body">
                <div className="zone-name">
                  <span>{zone.name}</span>
                  {zone.station && <span className="zone-tag">Station</span>}
                </div>
                <div className="zone-sensor">
                  <span
                    className="zone-lamp"
                    data-on={sensorOn || undefined}
                    aria-hidden
                  />
                  Sensor {zone.sensor}
                  {here && <strong className="zone-flag">Train here</strong>}
                  {next && <strong className="zone-flag">Next</strong>}
                </div>
                <dl className="zone-figures">
                  <div>
                    <dt>Took</dt>
                    <dd>
                      {stat?.lastGap == null ? '–' : formatSpan(stat.lastGap)}
                    </dd>
                  </div>
                  <div>
                    <dt>Average</dt>
                    <dd>
                      {stat?.averageGap == null
                        ? '–'
                        : formatSpan(stat.averageGap)}
                    </dd>
                  </div>
                </dl>
                <div className="zone-hits">
                  <span className="zone-hits-label">Recent sensor hits</span>
                  {times.length === 0 ? (
                    <span className="muted">
                      {since ? `none since ${since}` : 'none yet'}
                    </span>
                  ) : (
                    times.map((at) => (
                      <span key={at} className="zone-hit">
                        {formatAge(at, now)}
                      </span>
                    ))
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </Section>
  )
}
