import { Badge, LinkButton } from '@esp32-web/ui'
import type { TrainConfig, TrainStatus } from '@loconet-gateway/api'
import { ErrorText, formatDuration, SPEED_MAX } from '@loconet-gateway/common'

import Stat from '../../components/Stat'
import useGateway from '../../hooks/useGateway'
import useTrainDriver from '../../hooks/useTrainDriver'
import useZoneLabel from '../../hooks/useZoneLabel'
import formatSpan from '../../utils/formatSpan'
import type { Lap } from '../../utils/lapTimes'
import lastLapMs from '../../utils/lastLapMs'
import trainStateLook from '../../utils/trainStateLook'
import TrainButtons from './TrainButtons'

export interface TrainOverviewProps {
  train: TrainStatus
  config: TrainConfig | null
  laps: Lap[]
}

function zoneName(config: TrainConfig | null, zone: number | null) {
  if (zone === null) return 'Unknown'
  return config?.zones[zone - 1]?.name ?? `Zone ${zone}`
}

function showText(config: TrainConfig | null) {
  if (!config?.schedule.enabled) return 'Not scheduled'
  return `${config.schedule.start} to ${config.schedule.end}`
}

function showDetail(train: TrainStatus, zone: string) {
  const now = train.time ? `Now ${train.time} ${zone}`.trim() : 'Time not set'
  if (!train.show.scheduled) return now
  return `${now} · ${train.show.active ? 'show on' : 'outside the show'}`
}

/**
 * The train's state, where it is, its figures, and buttons to start and stop attract mode.
 */
export default function TrainOverview({
  train,
  config,
  laps,
}: TrainOverviewProps) {
  const driver = useTrainDriver(train)
  const power = useGateway((state) => state.power.state)
  const look = trainStateLook(train.state, power)
  const moving = train.state !== 'stopped'
  const lastLap = lastLapMs(train, laps)
  const zone = useZoneLabel()

  return (
    <section className="train-hero" data-state={train.state}>
      <div className="train-hero-head">
        <div className="train-hero-heading">
          <h1 className="train-hero-title christmas-gold">Christmas train</h1>
          <div className="train-hero-badges">
            <Badge tone={look.tone} dot>
              {look.label}
            </Badge>
            <Badge tone="outline">
              {train.mode === 'attract' ? 'Attract mode' : 'Manual'}
            </Badge>
            {train.finishing && (
              <Badge tone="warning" dot>
                Parking at the next station
              </Badge>
            )}
            {config && <Badge tone="outline">Loco {config.address}</Badge>}
          </div>
          {train.message && train.state !== 'stalled' && (
            <p className="train-message">{train.message}</p>
          )}
        </div>
        <div className="train-hero-actions">
          <TrainButtons train={train} driver={driver} />
          <LinkButton href="/" variant="ghost" iconEnd="chevronRight">
            Train app
          </LinkButton>
        </div>
      </div>
      <ErrorText error={driver.error} />
      <div className="stat-grid">
        <Stat
          label="Speed"
          icon="gauge"
          value={train.speed}
          meter={train.speed / SPEED_MAX}
          detail={
            config
              ? `Cruise ${config.cruise_speed}, limit ${config.speed_limit}`
              : `of ${SPEED_MAX}`
          }
          tone={moving ? 'success' : undefined}
        />
        <Stat
          label="Zone"
          icon="mapPin"
          value={zoneName(config, train.zone)}
          detail={train.zone === null ? 'Not seen yet' : `Zone ${train.zone}`}
        />
        <Stat
          label="Next"
          icon="arrowRight"
          value={
            train.next_zone === null
              ? 'None'
              : zoneName(config, train.next_zone)
          }
          detail={
            train.departs_in_ms !== null
              ? `Leaves in ${formatDuration(train.departs_in_ms)}`
              : train.next_zone === null
                ? 'Not moving'
                : `Zone ${train.next_zone}`
          }
        />
        <Stat
          label="Laps"
          icon="flag"
          value={train.laps}
          detail={
            lastLap !== null
              ? `Last lap ${formatSpan(lastLap)}`
              : 'No lap timed yet'
          }
        />
        <Stat
          label="Running for"
          icon="clock"
          value={formatDuration(train.running_ms)}
          detail={moving ? 'Since it started' : 'Not running'}
        />
        <Stat
          label="Show"
          icon="treePine"
          value={showText(config)}
          detail={showDetail(train, zone)}
          tone={train.show.active ? 'success' : undefined}
        />
      </div>
    </section>
  )
}
