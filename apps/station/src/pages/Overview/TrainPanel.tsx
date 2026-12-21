/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainStatus, TrainZone } from '@loconet-web-gateway/api'
import { zoneName } from '@loconet-web-gateway/common'
import { Badge } from '@loconet-web-gateway/ui'
import { useState } from 'react'
import StationIcon from '../../components/StationIcon'
import ProblemNotice from '../../features/train/components/ProblemNotice'
import TrainButtons from '../../features/train/components/TrainButtons'
import useTrainDriver from '../../features/train/hooks/useTrainDriver'
import directionLabel from '../../features/train/utils/directionLabel'
import modeLabel from '../../features/train/utils/modeLabel'
import useGateway from '../../hooks/useGateway'
import useTrainConfig from '../../hooks/useTrainConfig'
import trainStateLook from '../../utils/trainStateLook'
import TrainTripLine from './TrainTripLine'

const NO_ZONES: TrainZone[] = []

function hoursText(hours: TrainStatus['hours']) {
  if (!hours.scheduled) return 'Not set'
  return hours.open ? 'Open' : 'Closed'
}

function TrainSummary({
  train,
  zones,
  address,
}: {
  train: TrainStatus
  zones: TrainZone[]
  address: number | null
}) {
  const driver = useTrainDriver(train)
  const power = useGateway((state) => state.power.state)
  const look = trainStateLook(train.state, power)
  const [picked, setPicked] = useState<number | null>(null)
  const pickedZone = picked === null ? null : zones[picked]

  return (
    <>
      <div className="mini-train-head">
        <Badge tone={look.tone} dot>
          {look.label}
        </Badge>
        <Badge tone="outline">{modeLabel(train.mode)}</Badge>
        {train.finishing && <Badge tone="warning">Finishing</Badge>}
      </div>
      <div className="mini-train-where">
        <span>{zoneName(zones, train.zone)}</span>
        <StationIcon name="arrowRight" size={18} />
        <span className="muted">
          {train.next_zone === null ? 'None' : zoneName(zones, train.next_zone)}
        </span>
      </div>
      <TrainTripLine train={train} zones={zones} />
      {train.problem || train.state === 'stalled' ? (
        <ProblemNotice
          train={train}
          zones={zones}
          address={address}
          driver={driver}
        />
      ) : (
        train.message && <p className="mini-train-message">{train.message}</p>
      )}
      <ol className="mini-zones">
        {zones.map((zone, index) => (
          <li
            key={zone.sensor}
            data-here={train.zone === index + 1 || undefined}
            data-next={train.next_zone === index + 1 || undefined}
            data-station={zone.station || undefined}
          >
            <button
              type="button"
              title={zone.name}
              aria-pressed={picked === index}
              onClick={() => setPicked(picked === index ? null : index)}
            >
              <span>{index + 1}</span>
              <small>{zone.name}</small>
            </button>
          </li>
        ))}
      </ol>
      {pickedZone && (
        <p className="mini-zone-picked">
          Zone {(picked ?? 0) + 1}: {pickedZone.name}, sensor{' '}
          {pickedZone.sensor}
          {pickedZone.station ? ', a station' : ''}
        </p>
      )}
      <dl className="mini-facts" data-row>
        <div>
          <dt>Speed</dt>
          <dd>{train.speed}</dd>
        </div>
        <div>
          <dt>Direction</dt>
          <dd>{directionLabel(train.direction)}</dd>
        </div>
        <div>
          <dt>Trips</dt>
          <dd>{train.trips}</dd>
        </div>
        <div>
          <dt>Hours</dt>
          <dd data-tone={train.hours.open ? 'success' : undefined}>
            {hoursText(train.hours)}
          </dd>
        </div>
      </dl>
      <div className="mini-actions">
        <TrainButtons train={train} driver={driver} compact />
      </div>
    </>
  )
}

/**
 * The Christmas Train in brief: where it is and goes next, its trip, its zones, its figures, and
 * start, finish and stop.
 */
export default function TrainPanel() {
  const train = useGateway((state) => state.train)
  const config = useTrainConfig()
  if (!train) return <p className="muted">No train reported.</p>
  return (
    <TrainSummary
      train={train}
      zones={config?.zones ?? NO_ZONES}
      address={config?.train.address ?? null}
    />
  )
}
