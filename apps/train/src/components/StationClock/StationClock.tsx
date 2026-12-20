import useNow from '../../hooks/useNow'
import formatClock from '../../utils/formatClock'

/**
 * The station clock: the time here, updated every few seconds.
 */
export default function StationClock() {
  const now = useNow(true, 5_000)
  return (
    <time className="station-clock" dateTime={new Date(now).toISOString()}>
      {formatClock(new Date(now))}
    </time>
  )
}
