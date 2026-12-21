/* SPDX-License-Identifier: GPL-3.0-or-later */
import SplitFlap from '../../../../components/SplitFlap'
import useCountdownSeconds from '../../hooks/useCountdownSeconds'
import countdownFace from '../../utils/countdownFace'
import './departureCountdown.css'

export interface DepartureCountdownProps {
  departsInMs: number
  receivedAt: number | null
}

/**
 * The time until the train leaves on split-flap tiles, ticking on its own so nothing around it
 * re-renders.
 */
export default function DepartureCountdown({
  departsInMs,
  receivedAt,
}: DepartureCountdownProps) {
  const seconds = useCountdownSeconds(departsInMs, receivedAt) ?? 0
  const face =
    seconds < 60
      ? `0:${String(seconds).padStart(2, '0')}`
      : countdownFace(seconds)
  return (
    <span className="departure-countdown">
      <span className="visually-hidden">
        {seconds > 0
          ? `Departs in ${seconds} ${seconds === 1 ? 'second' : 'seconds'}`
          : 'Departing now'}
      </span>
      <SplitFlap text={face} length={face.length} />
    </span>
  )
}
