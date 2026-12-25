/* SPDX-License-Identifier: GPL-3.0-or-later */

import type { Throttle } from '@loconet-web-gateway/api'
import { SPEED_MAX } from '@loconet-web-gateway/common'
import { Button } from '@loconet-web-gateway/ui'
import AcquireForm from '../../features/throttles/components/AcquireForm'
import QuickAcquire from '../../features/throttles/components/QuickAcquire'
import useLiveThrottle from '../../features/throttles/hooks/useLiveThrottle'
import useThrottleDriver from '../../features/throttles/hooks/useThrottleDriver'
import useGateway from '../../hooks/useGateway'
import sortedBy from '../../utils/sortedBy'

function ThrottleRow({ throttle: stored }: { throttle: Throttle }) {
  const throttle = useLiveThrottle(stored)
  const driver = useThrottleDriver(throttle)
  const driving = throttle.state === 'in_use'
  return (
    <li className="mini-throttle" data-state={throttle.state}>
      <span className="mini-address">{throttle.address}</span>
      <span className="mini-speed">
        <span className="mini-bar">
          <span style={{ width: `${(driver.speed / SPEED_MAX) * 100}%` }} />
        </span>
        <span className="mono">
          {throttle.emergency_stop && driver.speed === 0
            ? 'E-stop'
            : driver.speed}
        </span>
        <span className="muted">
          {throttle.direction === 'forward' ? 'Fwd' : 'Rev'}
        </span>
      </span>
      <span className="mini-actions">
        <Button
          size="sm"
          icon="minus"
          aria-label="Slower"
          disabled={!driving}
          onClick={() => driver.setSpeed(driver.speed - 4)}
        />
        <Button
          size="sm"
          icon="plus"
          aria-label="Faster"
          disabled={!driving}
          onClick={() => driver.setSpeed(driver.speed + 4)}
        />
        <Button
          size="sm"
          icon="square"
          aria-label="Stop"
          disabled={!driving}
          onClick={() => driver.setSpeed(0)}
        />
      </span>
    </li>
  )
}

/**
 * The throttles as compact rows with speed buttons, and ways to acquire another.
 */
export default function ThrottlesPanel() {
  const throttles = useGateway((state) => state.throttles)
  const list = sortedBy(throttles, (throttle) => throttle.address)
  return (
    <>
      <AcquireForm />
      {list.length > 0 && (
        <ul className="mini-list">
          {list.map((throttle) => (
            <ThrottleRow key={throttle.address} throttle={throttle} />
          ))}
        </ul>
      )}
      <QuickAcquire />
    </>
  )
}
