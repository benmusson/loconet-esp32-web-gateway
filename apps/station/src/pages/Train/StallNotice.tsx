import { Button, hashFor } from '@esp32-web/ui'
import type { TrainStatus, TrainZone } from '@loconet-gateway/api'

import StationIcon from '../../components/StationIcon'
import useGateway from '../../hooks/useGateway'
import useGatewayNow from '../../hooks/useGatewayNow'
import useTrainTimings from '../../hooks/useTrainTimings'
import { monitorQueryStore } from '../../store'
import stallText from '../../utils/stallText'
import './stallNotice.css'

export interface StallNoticeProps {
  train: TrainStatus
  zones: TrainZone[]
}

/**
 * While the train is stalled: where and for how long, the gateway's reason, and a link to the
 * monitor filtered to the sensor the train did not reach.
 */
export default function StallNotice({ train, zones }: StallNoticeProps) {
  const { visits } = useTrainTimings(zones)
  const now = useGatewayNow()
  const power = useGateway((state) => state.power.state)
  const powerOff = power === 'off' || power === 'emergency_stop'
  if (train.state !== 'stalled') return null
  const from = train.zone === null ? null : (zones[train.zone - 1] ?? null)
  const to =
    train.next_zone === null ? null : (zones[train.next_zone - 1] ?? null)
  const last = visits.at(-1)
  const stalledFor =
    last && now !== null && last.zone === train.zone ? now - last.at : null

  const reason = train.message ?? 'It did not reach the next zone in time.'
  const sentence = /[.!?]$/.test(reason) ? reason : `${reason}.`
  const check = powerOff
    ? 'Track power is off, so the train cannot move. Turn power on, then restart it.'
    : to
      ? `Check that sensor ${to.sensor} reports when the train passes.`
      : ''
  const advice = `${sentence} ${check}`.trim()

  const openMonitor = () => {
    if (to) monitorQueryStore.dispatch(`address=${to.sensor} `)
    location.hash = hashFor('monitor')
  }

  return (
    <div className="stall-notice" role="alert">
      <StationIcon name="circleAlert" size={18} />
      <div className="stall-notice-text">
        <strong>
          {stallText(from?.name ?? null, to?.name ?? null, stalledFor)}
        </strong>
        <span>{advice}</span>
      </div>
      <Button size="sm" onClick={openMonitor}>
        <StationIcon name="activity" size={14} />
        {to ? `Sensor ${to.sensor} in the monitor` : 'Open the monitor'}
      </Button>
    </div>
  )
}
