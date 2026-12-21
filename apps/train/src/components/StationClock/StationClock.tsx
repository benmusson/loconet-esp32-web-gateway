import useMinuteClock from '../../hooks/useMinuteClock'
import formatClock from '../../utils/formatClock'

/**
 * The station clock: the time here, updated as each minute begins.
 */
export default function StationClock() {
  const now = useMinuteClock()
  return (
    <time className="station-clock" dateTime={now.toISOString()}>
      {formatClock(now)}
    </time>
  )
}
