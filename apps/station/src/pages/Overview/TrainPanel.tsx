import { Badge, useResource } from '@esp32-web/ui'
import type { TrainStatus, TrainZone } from '@loconet-gateway/api'
import { formatDuration } from '@loconet-gateway/common'

import StationIcon from '../../components/StationIcon'
import useGateway from '../../hooks/useGateway'
import useTrainDriver from '../../hooks/useTrainDriver'
import useTrainTimings from '../../hooks/useTrainTimings'
import { trainSettingsResource } from '../../store'
import formatSpan from '../../utils/formatSpan'
import lastLapMs from '../../utils/lastLapMs'
import trainStateLook from '../../utils/trainStateLook'
import TrainButtons from '../Train/TrainButtons'

const NO_ZONES: TrainZone[] = []

function zoneName(zones: TrainZone[], zone: number | null) {
  if (zone === null) return 'Unknown'
  return zones[zone - 1]?.name ?? `Zone ${zone}`
}

function TrainSummary({
  train,
  zones,
}: {
  train: TrainStatus
  zones: TrainZone[]
}) {
  const driver = useTrainDriver(train)
  const { laps } = useTrainTimings(zones)
  const look = trainStateLook(train.state)
  const lastLap = lastLapMs(train, laps)

  return (
    <>
      <div className="mini-train-head">
        <Badge tone={look.tone} dot>
          {look.label}
        </Badge>
        <Badge tone="outline">
          {train.mode === 'attract' ? 'Attract mode' : 'Manual'}
        </Badge>
        {train.finishing && <Badge tone="warning">Parking</Badge>}
      </div>
      <div className="mini-train-where">
        <span>{zoneName(zones, train.zone)}</span>
        <StationIcon name="arrowRight" size={18} />
        <span className="muted">
          {train.next_zone === null ? 'None' : zoneName(zones, train.next_zone)}
        </span>
      </div>
      {train.message && <p className="mini-train-message">{train.message}</p>}
      <ol className="mini-zones">
        {zones.map((zone, index) => (
          <li
            key={zone.sensor}
            data-here={train.zone === index + 1 || undefined}
            data-next={train.next_zone === index + 1 || undefined}
            data-station={zone.station || undefined}
            title={zone.name}
          >
            <span>{index + 1}</span>
            <small>{zone.name}</small>
          </li>
        ))}
      </ol>
      <dl className="mini-facts" data-row>
        <div>
          <dt>Speed</dt>
          <dd>{train.speed}</dd>
        </div>
        <div>
          <dt>Laps</dt>
          <dd>{train.laps}</dd>
        </div>
        <div>
          <dt>Last lap</dt>
          <dd>{lastLap === null ? '–' : formatSpan(lastLap)}</dd>
        </div>
        <div>
          <dt>Running</dt>
          <dd>{formatDuration(train.running_ms)}</dd>
        </div>
      </dl>
      <div className="mini-actions">
        <TrainButtons train={train} driver={driver} compact />
      </div>
    </>
  )
}

/**
 * The Christmas train in brief: where it is and goes next, its zones, its figures, and start,
 * park and stop.
 */
export default function TrainPanel() {
  const train = useGateway((state) => state.train)
  const zones =
    useResource(trainSettingsResource).data?.config.zones ?? NO_ZONES
  if (!train) return <p className="muted">No train reported.</p>
  return <TrainSummary train={train} zones={zones} />
}
