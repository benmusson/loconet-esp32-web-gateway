/* SPDX-License-Identifier: GPL-3.0-or-later */
import { Icon } from '@loconet-web-gateway/ui'

import SplitFlap from '../../../../components/SplitFlap'
import useCountdownSeconds from '../../hooks/useCountdownSeconds'
import countdownFace from '../../utils/countdownFace'

export interface DepartureCountdownProps {
  departsInMs: number
  receivedAt: number | null
}

/**
 * The seconds until the train leaves the station on split-flap tiles, ticking on its own so
 * nothing around it re-renders.
 */
export default function DepartureCountdown({
  departsInMs,
  receivedAt,
}: DepartureCountdownProps) {
  const seconds = useCountdownSeconds(departsInMs, receivedAt) ?? 0
  const face = countdownFace(seconds)
  return (
    <p className="status-card-line status-card-countdown">
      <span className="visually-hidden">
        {seconds > 0
          ? `Departs in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`
          : 'Departing now'}
      </span>
      <span className="status-card-countdown-face" aria-hidden>
        <Icon name="clock" size={17} />
        {seconds > 0 ? (
          <>
            Departs in <SplitFlap text={face} length={face.length} />
            {seconds < 60 && ' s'}
          </>
        ) : (
          'Departing now'
        )}
      </span>
    </p>
  )
}
