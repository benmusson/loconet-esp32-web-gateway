/* SPDX-License-Identifier: GPL-3.0-or-later */

import type {
  TrainConfig,
  TrainStatus,
  TrainZone,
} from '@loconet-web-gateway/api'
import {
  ErrorText,
  formatDuration,
  zoneName,
} from '@loconet-web-gateway/common'
import { Badge, LinkButton } from '@loconet-web-gateway/ui'

import Stat from '../../components/Stat'
import ProblemNotice from '../../features/train/components/ProblemNotice'
import TrainButtons from '../../features/train/components/TrainButtons'
import useTrainDriver from '../../features/train/hooks/useTrainDriver'
import directionLabel from '../../features/train/utils/directionLabel'
import modeLabel from '../../features/train/utils/modeLabel'
import scheduleLook from '../../features/train/utils/scheduleLook'
import useGateway from '../../hooks/useGateway'
import useZoneLabel from '../../hooks/useZoneLabel'
import { SPEED_MAX } from '../../utils/clampSpeed'
import trainStateLook from '../../utils/trainStateLook'
import TripStat from './TripStat'

const NO_ZONES: TrainZone[] = []

export interface TrainOverviewProps {
  train: TrainStatus
  config: TrainConfig | null
}

/**
 * The train's state, where it is, its figures, and buttons to start, finish and stop the
 * timetable.
 */
export default function TrainOverview({ train, config }: TrainOverviewProps) {
  const driver = useTrainDriver(train)
  const power = useGateway((state) => state.power.state)
  const look = trainStateLook(train.state, power)
  const moving = train.state !== 'stopped'
  const zones = config?.zones ?? NO_ZONES
  const schedule = scheduleLook(config?.schedule ?? null, train, useZoneLabel())

  return (
    <section className="train-hero" data-state={train.state}>
      <div className="train-hero-head">
        <div className="train-hero-heading">
          <h1 className="train-hero-title christmas-gold">Christmas Train</h1>
          <div className="train-hero-badges">
            <Badge tone={look.tone} dot>
              {look.label}
            </Badge>
            <Badge tone="outline">{modeLabel(train.mode)}</Badge>
            <Badge tone="outline">{directionLabel(train.direction)}</Badge>
            {train.finishing && (
              <Badge tone="warning" dot>
                Finishing at the next station
              </Badge>
            )}
            {config && (
              <Badge tone="outline">Loco {config.train.address}</Badge>
            )}
          </div>
          {train.message && !train.problem && train.state !== 'stalled' && (
            <p className="train-message">{train.message}</p>
          )}
        </div>
        <div className="train-hero-actions">
          <TrainButtons train={train} driver={driver} />
          <LinkButton
            href="/"
            variant="ghost"
            iconEnd="chevronRight"
            className="train-app-link"
          >
            Train app
          </LinkButton>
        </div>
      </div>
      <ErrorText error={driver.error} />
      <ProblemNotice
        train={train}
        zones={zones}
        address={config?.train.address ?? null}
        driver={driver}
      />
      <div className="stat-grid">
        <Stat
          label="Speed"
          icon="gauge"
          value={train.speed}
          meter={train.speed / SPEED_MAX}
          detail={
            config
              ? `Regular ${config.timetable.regular_speed}, limit ${config.train.speed_limit}`
              : `of ${SPEED_MAX}`
          }
          tone={moving ? 'success' : undefined}
        />
        <Stat
          label="Zone"
          icon="mapPin"
          value={zoneName(zones, train.zone)}
          detail={
            train.next_zone === null
              ? 'Not moving'
              : `Next ${zoneName(zones, train.next_zone)}`
          }
        />
        <TripStat train={train} zones={zones} />
        <Stat
          label={moving ? 'Running for' : 'Last run'}
          icon="clock"
          value={moving ? formatDuration(train.running_ms) : 'Stopped'}
          detail={
            moving
              ? 'Since it started'
              : train.running_ms > 0
                ? `Ran for ${formatDuration(train.running_ms)}`
                : 'Not run yet'
          }
        />
        <Stat
          label="Trips"
          icon="flag"
          value={train.trips}
          detail="Since the gateway started"
        />
        <Stat
          label="Schedule"
          icon="treePine"
          value={schedule.value}
          detail={schedule.detail}
          tone={schedule.active ? 'success' : undefined}
        />
      </div>
    </section>
  )
}
