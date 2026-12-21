/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { TrainStatus, TrainZone } from '@loconet-web-gateway/api'
import { Button } from '@loconet-web-gateway/ui'
import { useNavigate } from 'react-router'

import StationIcon from '../../../../components/StationIcon'
import useGateway from '../../../../hooks/useGateway'
import useGatewayNow from '../../../../hooks/useGatewayNow'
import usePowerCommand from '../../../../hooks/usePowerCommand'
import type { TrainDriver } from '../../hooks/useTrainDriver'
import useZoneVisits from '../../hooks/useZoneVisits'
import problemLook from '../../utils/problemLook'
import './problemNotice.css'

export interface ProblemNoticeProps {
  train: TrainStatus
  zones: TrainZone[]
  address: number | null
  driver: TrainDriver
}

/**
 * What went wrong with the train, worded from the cause the gateway reports, with the way out
 * that fits: Turn on and Restart after a power cut, or the monitor filtered to the sensor the
 * train did not reach after a stall.
 */
export default function ProblemNotice({
  train,
  zones,
  address,
  driver,
}: ProblemNoticeProps) {
  const visits = useZoneVisits(zones)
  const now = useGatewayNow()
  const power = usePowerCommand()
  const navigate = useNavigate()
  const powerOn = useGateway((state) => state.power.state === 'on')
  const problem =
    train.problem ?? (train.state === 'stalled' ? 'stalled' : null)
  if (!problem) return null
  const from = train.zone === null ? null : (zones[train.zone - 1] ?? null)
  const to =
    train.next_zone === null ? null : (zones[train.next_zone - 1] ?? null)
  const entered =
    (train.zone === null ? null : train.zones?.[train.zone - 1]?.entered_ms) ??
    visits.findLast((visit) => visit.zone === train.zone)?.at ??
    null
  const look = problemLook(problem, {
    from: from?.name ?? null,
    to: to?.name ?? null,
    stalledFor: entered !== null && now !== null ? now - entered : null,
    address,
    powerOn,
  })

  const openMonitor = () => {
    navigate(
      to
        ? `/monitor?${new URLSearchParams({ filter: `address=${to.sensor} ` })}`
        : '/monitor'
    )
  }

  return (
    <div
      className="problem-notice"
      data-tone={
        problem === 'zone_skipped' || (problem === 'power_off' && powerOn)
          ? 'info'
          : 'danger'
      }
      role="alert"
    >
      <StationIcon name="circleAlert" size={18} />
      <div className="problem-notice-text">
        <strong>{look.title}</strong>
        <span>{look.detail}</span>
      </div>
      <div className="problem-notice-actions">
        {look.turnOn && (
          <Button
            size="sm"
            icon="power"
            disabled={power.isPending}
            onClick={() => power.mutate('on')}
          >
            Turn on
          </Button>
        )}
        {look.restart && (
          <Button
            size="sm"
            icon="play"
            disabled={driver.busy}
            onClick={driver.start}
          >
            Restart
          </Button>
        )}
        {look.checkSensor && to && (
          <Button size="sm" onClick={openMonitor}>
            <StationIcon name="activity" size={14} />
            Sensor {to.sensor} in the monitor
          </Button>
        )}
      </div>
    </div>
  )
}
