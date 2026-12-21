/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainStatus, TrainZone } from '@loconet-web-gateway/api'
import { Icon, Section } from '@loconet-web-gateway/ui'
import { type CSSProperties, useMemo } from 'react'
import useHistorySince from '../../features/train/hooks/useHistorySince'
import formatSpan from '../../features/train/utils/formatSpan'
import hitsByAddress from '../../features/train/utils/hitsByAddress'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import formatAge from '../../utils/formatAge'

const HITS_SHOWN = 3

export interface ZoneTrackProps {
  train: TrainStatus
  zones: TrainZone[]
}

function flagText(here: boolean, next: boolean, destination: boolean) {
  if (here) return 'Train here'
  if (next) return 'Next'
  return destination ? 'Destination' : ''
}

function span(milliseconds: number | null | undefined) {
  return milliseconds == null ? '–' : formatSpan(milliseconds)
}

/**
 * The zones in the order the train passes them running forward, marking where it is, where it goes
 * next and the trip's destination, each with its sensor, recent hits and crossing times.
 */
export default function ZoneTrack({ train, zones }: ZoneTrackProps) {
  const hits = useGateway((state) => state.sensorHits)
  const sensors = useGateway((state) => state.sensors)
  const now = useGatewayNow()
  const since = useHistorySince()
  const recent = useMemo(() => hitsByAddress(hits, HITS_SHOWN), [hits])
  const destination = train.timetable[0]?.to ?? null

  return (
    <Section
      title="Zones"
      description="In the order the train passes them running forward. Crossing times are scaled to regular speed."
    >
      <ol
        className="zone-track"
        data-direction={train.direction}
        style={{ '--zones': zones.length } as CSSProperties}
      >
        {zones.map((zone, index) => {
          const number = index + 1
          const crossing = train.zones[index]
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
              data-destination={destination === number || undefined}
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
                </div>
                <strong className="zone-flag">
                  {flagText(here, next, destination === number)}
                </strong>
                <dl className="zone-figures">
                  <div>
                    <dt>Crossing</dt>
                    <dd>{span(crossing?.last_ms)}</dd>
                  </div>
                  <div>
                    <dt>Average</dt>
                    <dd>{span(crossing?.average_ms)}</dd>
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
